#!/usr/bin/env python3
"""Generate frozen cases for held-out event-level realized flow pressure prediction."""
from __future__ import annotations

import argparse
import csv
import gzip
import hashlib
import itertools
import io
import json
import math
import platform
import shutil
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

from abm import make_noise_schedule, run_condition, validate
from analyze_thesis006_factorial import FACTOR_KEYS, factor_config

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
MODEL_PATH = HERE / "abm_config.json"
CONFIG_PATH = HERE / "realized_flow_pressure_config_0.8.10-r2.json"
FACTORIAL_CONFIG_PATH = HERE / "thesis006_factorial_config.json"
PROTOCOL_PATH = HERE / "REALIZED_FLOW_PRESSURE_PROTOCOL_0.8.10-r2.md"
ANALYZER_PATH = HERE / "analyze_realized_flow_pressure_prediction.R"
DEFAULT_OUTPUT_ROOT = HERE / "output/realized-flow-pressure-r2"

BASE_PATH_FIELDS = [
    "stage", "cell_split", "seed", "cell_id", *FACTOR_KEYS,
    "assigned_path", "sustained_return", "eligible_5tick", "confirmation_tick",
    "post_recovery_departure_5tick", "unconditional_5tick_departure",
    "landmark_event", "landmark_arbitrage_event", "landmark_noise_order_input",
    "landmark_trend_order_input", "landmark_panic_fired", "landmark_lp_withdrawal",
    "reserve_x", "reserve_y", "arbitrage_wallet_x", "arbitrage_wallet_y",
    "noise_wallet_x", "noise_wallet_y", "trend_panic_wallet_x", "trend_panic_wallet_y",
    "selected_flow_direction", "adverse_order_input_x", "adverse_order_input_y",
    "available_capacity_input_x", "available_capacity_input_y", "R_rec",
    "log1p_R_rec", "zero_capacity",
    "error_over_band_signed", "log_reserve_x", "log_reserve_y",
    "log_capacity_input_initial_fraction_x", "log_capacity_input_initial_fraction_y",
    "log_adverse_order_initial_fraction_x", "log_adverse_order_initial_fraction_y",
    "capacity_fraction", "capacity_reference_initial", "depth_scale",
    "order_proportional", "panic_enabled", "adaptive_lp",
    "lp_withdrawn_by_landmark", "panic_fired_at_landmark", "shock_magnitude",
    "band_tolerance", "observed_signed_net_buy_pressure", "realized_adverse_flow_fraction",
    "realized_flow_log_displacement", "realized_flow_correction_log_capacity",
    "realized_flow_input_side", "R_realized", "log1p_R_realized", "zero_capacity_realized",
]


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def factorial_cells(config: dict) -> list[dict]:
    levels = [
        config["depth_scales"], config["capacity_fractions"],
        config["capacity_references"], config["order_scaling"],
        config["panic_enabled"], config["adaptive_lp"],
        config["shock_log_returns"], config["band_tolerances"],
    ]
    cells = []
    for index, values in enumerate(itertools.product(*levels), start=1):
        cells.append({"cell_id": f"c{index:03d}", **dict(zip(FACTOR_KEYS, values))})
    return cells


def cell_is_confirmation(cell: dict) -> bool:
    factors = {key: cell[key] for key in FACTOR_KEYS}
    material = json.dumps(factors, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return int(hashlib.sha256(material).hexdigest()[:8], 16) % 4 == 0


def assigned_seed_range(spec: dict, stage: str) -> range:
    values = spec["seed_ranges"][stage]
    start, count = int(values["start"]), int(values["count"])
    end = start + count
    for forbidden_start, forbidden_end in spec["seed_ranges"]["forbidden"]:
        if start < int(forbidden_end) and int(forbidden_start) < end:
            raise ValueError(f"{stage} seeds overlap frozen range {forbidden_start}–{forbidden_end - 1}")
    return range(start, end)


def first_confirmation(rows: list[dict], band: float) -> dict | None:
    for previous, current in zip(rows[1:], rows[2:]):
        if int(current["tick"]) != int(previous["tick"]) + 1:
            continue
        if (
            abs(float(previous["log_error"])) <= band + 1e-12
            and abs(float(current["log_error"])) <= band + 1e-12
        ):
            return current
    return None


def capped_order(config: dict, agent_key: str, token_key: str, fraction: float) -> float:
    requested = float(config[f"initial_reserve_{token_key}"]) * fraction
    available = max(0.0, float(config["__landmark_wallets"][agent_key][token_key]))
    return min(requested, available)


def ratio_features(rows: list[dict], landmark: dict, config: dict, cell: dict) -> dict:
    x, y = float(landmark["reserve_x"]), float(landmark["reserve_y"])
    initial_x, initial_y = float(config["initial_reserve_x"]), float(config["initial_reserve_y"])
    error = float(landmark["log_error"])
    band = float(cell["band_tolerance"])
    capacity_fraction = float(cell["capacity_fraction"])
    initial_capacity = cell["capacity_reference"] == "initial_reserves"
    arb_wallet_x = float(landmark["arbitrage_wallet_x"])
    arb_wallet_y = float(landmark["arbitrage_wallet_y"])
    noise_wallet_x = float(landmark["noise_wallet_x"])
    noise_wallet_y = float(landmark["noise_wallet_y"])
    trend_wallet_x = float(landmark["trend_panic_wallet_x"])
    trend_wallet_y = float(landmark["trend_panic_wallet_y"])
    wallets = {
        "noise": {"x": noise_wallet_x, "y": noise_wallet_y},
        "trend_panic": {"x": trend_wallet_x, "y": trend_wallet_y},
    }
    config = {**config, "__landmark_wallets": wallets}

    noise_fraction = float(config["noise_trader"]["order_fraction_of_initial_reserve"])
    trend_fraction = float(config["trend_panic_trader"]["trend_order_fraction_of_initial_reserve"])
    panic_fraction = float(config["trend_panic_trader"]["panic_sell_fraction_of_initial_reserve"])
    noise_x = capped_order(config, "noise", "x", noise_fraction)
    noise_y = capped_order(config, "noise", "y", noise_fraction)
    trend_x = capped_order(config, "trend_panic", "x", trend_fraction)
    trend_y = capped_order(config, "trend_panic", "y", trend_fraction)
    panic_used = sum(
        bool(row["panic_order_fired"]) and int(row["tick"]) <= int(landmark["tick"])
        for row in rows
    )
    panic_cfg = config["trend_panic_trader"]
    panic_remaining = (
        bool(cell["panic_enabled"])
        and panic_used < int(panic_cfg["panic_max_orders_per_run"])
    )
    panic_x = capped_order(config, "trend_panic", "x", panic_fraction) if panic_remaining else 0.0
    # Trend and panic are mutually exclusive. Use their configured upper envelope,
    # with the quote-input side able to receive only a trend buy-x order.
    adverse_order_x = noise_x + max(trend_x, panic_x)
    adverse_order_y = noise_y + trend_y

    capacity_reference_x = initial_x if initial_capacity else x
    capacity_reference_y = initial_y if initial_capacity else y
    capacity_input_x = min(capacity_fraction * capacity_reference_x, x, arb_wallet_x)
    capacity_input_y = min(capacity_fraction * capacity_reference_y, y, arb_wallet_y)
    impact_x = 2.0 * math.log1p(adverse_order_x / x)
    impact_y = 2.0 * math.log1p(adverse_order_y / y)
    correction_x = 2.0 * math.log1p(capacity_input_x / x)
    correction_y = 2.0 * math.log1p(capacity_input_y / y)
    ratio_x = impact_x / correction_y if correction_y > 0.0 else None
    ratio_y = impact_y / correction_x if correction_x > 0.0 else None

    if error < -1e-12:
        direction, q_adv, capacity_input, ratio = "sell-x", adverse_order_x, capacity_input_y, ratio_x
    elif error > 1e-12:
        direction, q_adv, capacity_input, ratio = "buy-x", adverse_order_y, capacity_input_x, ratio_y
    else:
        valid = [(ratio_x, "sell-x", adverse_order_x, capacity_input_y),
                 (ratio_y, "buy-x", adverse_order_y, capacity_input_x)]
        valid = [item for item in valid if item[0] is not None]
        if valid:
            ratio, direction, q_adv, capacity_input = max(valid, key=lambda item: float(item[0]))
        else:
            ratio, direction, q_adv, capacity_input = None, "maximum", 0.0, 0.0

    zero_capacity = int(ratio is None)
    log_ratio = math.log1p(float(ratio)) if ratio is not None else ""
    signed_pressure = float(landmark["normalized_net_buy_pressure_z"])
    if error > 1e-12:
        adverse_realized = max(0.0, signed_pressure)
    elif error < -1e-12:
        adverse_realized = max(0.0, -signed_pressure)
    else:
        adverse_realized = abs(signed_pressure)

    # Event-level realized DEX movement from the preceding tick close to the current
    # pre-arbitrage state. The current CEX reference move is removed by comparing pool prices directly.
    landmark_tick = int(landmark["tick"])
    previous = next((row for row in rows if int(row["tick"]) == landmark_tick - 1), None)
    realized_move = None
    correction_log_capacity = 0.0
    correction_side = "none"
    realized_ratio = None
    if previous is not None:
        previous_pool_price = float(previous["reserve_y"]) / float(previous["reserve_x"])
        prearb_pool_price = (
            float(landmark["active_reserve_y_before_arbitrage"])
            / float(landmark["active_reserve_x_before_arbitrage"])
        )
        realized_move = math.log(prearb_pool_price / previous_pool_price)
        end_capacity_x = min(capacity_fraction * capacity_reference_x, x, arb_wallet_x)
        end_capacity_y = min(capacity_fraction * capacity_reference_y, y, arb_wallet_y)
        sell_x_capacity = 2.0 * math.log1p(end_capacity_x / x)
        buy_x_capacity = 2.0 * math.log1p(end_capacity_y / y)
        if realized_move > 0.0:
            correction_side = "sell-x"
            correction_log_capacity = sell_x_capacity
        elif realized_move < 0.0:
            correction_side = "buy-x"
            correction_log_capacity = buy_x_capacity
        else:
            # With no realized displacement there is no directional correction.
            # Use the best available directional capacity to distinguish a true
            # zero-capacity case from a realized ratio of exactly zero.
            correction_side = "none"
            correction_log_capacity = max(sell_x_capacity, buy_x_capacity)
        if correction_log_capacity > 0.0:
            realized_ratio = abs(realized_move) / correction_log_capacity

    return {
        "landmark_event": str(landmark["event"]),
        "landmark_arbitrage_event": str(landmark["arbitrage_event"]),
        "landmark_noise_order_input": float(landmark["noise_order_input"] or 0.0),
        "landmark_trend_order_input": float(landmark["trend_order_input"] or 0.0),
        "landmark_panic_fired": int(bool(landmark["panic_order_fired"])),
        "landmark_lp_withdrawal": int(bool(landmark["lp_withdrawal_applied"])),
        "reserve_x": x,
        "reserve_y": y,
        "arbitrage_wallet_x": arb_wallet_x,
        "arbitrage_wallet_y": arb_wallet_y,
        "noise_wallet_x": noise_wallet_x,
        "noise_wallet_y": noise_wallet_y,
        "trend_panic_wallet_x": trend_wallet_x,
        "trend_panic_wallet_y": trend_wallet_y,
        "selected_flow_direction": direction,
        "adverse_order_input_x": adverse_order_x,
        "adverse_order_input_y": adverse_order_y,
        "available_capacity_input_x": capacity_input_x,
        "available_capacity_input_y": capacity_input_y,
        "R_rec": ratio if ratio is not None else "",
        "log1p_R_rec": log_ratio,
        "zero_capacity": zero_capacity,
        "error_over_band_signed": error / band if band > 0.0 else 0.0,
        "log_reserve_x": math.log(x),
        "log_reserve_y": math.log(y),
        "log_capacity_input_initial_fraction_x": math.log1p(capacity_input_x / initial_x),
        "log_capacity_input_initial_fraction_y": math.log1p(capacity_input_y / initial_y),
        "log_adverse_order_initial_fraction_x": math.log1p(adverse_order_x / initial_x),
        "log_adverse_order_initial_fraction_y": math.log1p(adverse_order_y / initial_y),
        "capacity_fraction": capacity_fraction,
        "capacity_reference_initial": int(initial_capacity),
        "depth_scale": float(cell["depth_scale"]),
        "order_proportional": int(cell["order_scaling"] == "reserve_proportional"),
        "panic_enabled": int(bool(cell["panic_enabled"])),
        "adaptive_lp": int(bool(cell["adaptive_lp"])),
        "lp_withdrawn_by_landmark": int(any(
            bool(row["lp_withdrawal_applied"]) and int(row["tick"]) <= int(landmark["tick"])
            for row in rows
        )),
        "panic_fired_at_landmark": int(bool(landmark["panic_order_fired"])),
        "shock_magnitude": abs(float(cell["shock_log_return"])),
        "band_tolerance": band,
        "observed_signed_net_buy_pressure": signed_pressure,
        "realized_adverse_flow_fraction": adverse_realized,
        "realized_flow_log_displacement": realized_move if realized_move is not None else "",
        "realized_flow_correction_log_capacity": correction_log_capacity,
        "realized_flow_input_side": correction_side,
        "R_realized": realized_ratio if realized_ratio is not None else "",
        "log1p_R_realized": math.log1p(realized_ratio) if realized_ratio is not None else "",
        "zero_capacity_realized": int(realized_ratio is None),
    }


def path_record(stage: str, cell_split: str, seed: int, cell: dict, rows: list[dict], config: dict) -> dict:
    band = float(cell["band_tolerance"])
    horizon = int(config["horizon_ticks"])
    landmark = first_confirmation(rows, band)
    sustained_return = int(landmark is not None)
    eligible = bool(landmark is not None and int(landmark["tick"]) + 5 <= horizon)
    target = ""
    features = {key: "" for key in BASE_PATH_FIELDS if key not in {
        "stage", "cell_split", "seed", "cell_id", *FACTOR_KEYS,
        "assigned_path", "sustained_return", "eligible_5tick", "confirmation_tick",
        "post_recovery_departure_5tick", "unconditional_5tick_departure",
    }}
    if eligible and landmark is not None:
        followup = [row for row in rows if int(landmark["tick"]) < int(row["tick"]) <= int(landmark["tick"]) + 5]
        if len(followup) != 5:
            raise ValueError("five-tick eligibility does not have exactly five observations")
        target = int(any(abs(float(row["log_error"])) > band + 1e-12 for row in followup))
        features = ratio_features(rows, landmark, config, cell)
    confirmation_tick = int(landmark["tick"]) if landmark is not None else ""
    return {
        "stage": stage,
        "cell_split": cell_split,
        "seed": seed,
        "cell_id": cell["cell_id"],
        **{key: cell[key] for key in FACTOR_KEYS},
        "assigned_path": 1,
        "sustained_return": sustained_return,
        "eligible_5tick": int(eligible),
        "confirmation_tick": confirmation_tick,
        "post_recovery_departure_5tick": target,
        "unconditional_5tick_departure": int(bool(target)),
        **features,
    }


def deterministic_gzip_writer(path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    raw = path.open("wb")
    zipped = gzip.GzipFile(fileobj=raw, mode="wb", filename="", mtime=0)
    text_handle = io.TextIOWrapper(zipped, encoding="utf-8", newline="")
    writer = csv.DictWriter(text_handle, fieldnames=BASE_PATH_FIELDS, extrasaction="ignore")
    writer.writeheader()
    return raw, zipped, text_handle, writer


def write_r_analysis_spec(path: Path, spec: dict) -> None:
    def quote(value: str) -> str:
        return json.dumps(value, ensure_ascii=True)

    def vector(values: list[str]) -> str:
        return "c(" + ", ".join(quote(str(value)) for value in values) + ")"

    source = "\n".join([
        "pressure_ratio_spec <- list(",
        f"  protocol_version = {quote(spec['protocol_version'])},",
        f"  raw_features = {vector(spec['raw_features'])},",
        f"  continuous_features = {vector(spec['continuous_features'])},",
        f"  categorical_features = {vector(spec['categorical_features'])},",
        f"  model = list(max_iterations = {int(spec['model']['max_iterations'])}),",
        "  bootstrap = list(",
        f"    rng_seed = {int(spec['bootstrap']['rng_seed'])},",
        f"    resamples = {int(spec['bootstrap']['resamples'])}",
        "  )",
        ")",
        "",
    ])
    path.write_text(source, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-root", type=Path, default=DEFAULT_OUTPUT_ROOT)
    args = parser.parse_args()

    spec = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    factorial = json.loads(FACTORIAL_CONFIG_PATH.read_text(encoding="utf-8"))
    model = json.loads(MODEL_PATH.read_text(encoding="utf-8"))
    validate(model)
    if model["model_version"] != spec["model_version"]:
        raise ValueError("model version differs from the frozen configuration")
    cells = factorial_cells(factorial)
    if len(cells) != 576 or len({cell["cell_id"] for cell in cells}) != 576:
        raise ValueError("factorial must contain exactly 576 unique cells")
    confirmation_cells = [cell for cell in cells if cell_is_confirmation(cell)]
    fitting_cells = [cell for cell in cells if not cell_is_confirmation(cell)]
    if len(confirmation_cells) != spec["cell_holdout"]["confirmation_cells"]:
        raise ValueError("cell hash split differs from the frozen expected count")
    if len(fitting_cells) != spec["cell_holdout"]["model_fitting_cells"]:
        raise ValueError("model-fitting cell count differs from frozen configuration")
    expected_factor_levels = {
        "depth_scale": set(factorial["depth_scales"]),
        "capacity_fraction": set(factorial["capacity_fractions"]),
        "capacity_reference": set(factorial["capacity_references"]),
        "order_scaling": set(factorial["order_scaling"]),
        "panic_enabled": set(factorial["panic_enabled"]),
        "adaptive_lp": set(factorial["adaptive_lp"]),
        "shock_log_return": set(factorial["shock_log_returns"]),
        "band_tolerance": set(factorial["band_tolerances"]),
    }
    for split_name, group in (("fitting", fitting_cells), ("confirmation", confirmation_cells)):
        for key in FACTOR_KEYS:
            observed = {cell[key] for cell in group}
            if observed != expected_factor_levels[key]:
                raise ValueError(f"{split_name} cells omit a level of {key}")

    fitting_seeds = assigned_seed_range(spec, "model_fitting")
    confirmation_seeds = assigned_seed_range(spec, "confirmation")
    if set(fitting_seeds).intersection(confirmation_seeds):
        raise ValueError("model-fitting and confirmation seeds overlap")
    expected_fit_paths = len(fitting_cells) * len(fitting_seeds)
    expected_test_paths = len(confirmation_cells) * len(confirmation_seeds)
    if expected_fit_paths != spec["assigned_paths"]["model_fitting"]:
        raise ValueError("model-fitting path count differs from protocol")
    if expected_test_paths != spec["assigned_paths"]["confirmation"]:
        raise ValueError("confirmation path count differs from protocol")

    source_paths = [
        Path(__file__), ANALYZER_PATH, HERE / "abm.py", HERE / "confirm.py",
        HERE / "analyze_thesis006_factorial.py", HERE / "run.py",
    ]
    input_paths = [PROTOCOL_PATH, CONFIG_PATH, FACTORIAL_CONFIG_PATH, MODEL_PATH]
    source_hashes = {str(path.relative_to(ROOT)): sha256_file(path) for path in source_paths}
    input_hashes = {str(path.relative_to(ROOT)): sha256_file(path) for path in input_paths}
    id_material = json.dumps({"sources": source_hashes, "inputs": input_hashes}, sort_keys=True).encode("utf-8")
    run_id = "cex-dex-pressure-r-prediction-" + hashlib.sha256(id_material).hexdigest()[:12]
    output_dir = args.output_root.resolve() / f"{run_id}-{datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')}"
    output_dir.mkdir(parents=True, exist_ok=False)
    for path in input_paths:
        shutil.copy2(path, output_dir / path.name)
    shutil.copy2(Path(__file__), output_dir / Path(__file__).name)
    shutil.copy2(ANALYZER_PATH, output_dir / ANALYZER_PATH.name)
    analysis_spec_path = output_dir / "pressure_ratio_prediction_spec.R"
    write_r_analysis_spec(analysis_spec_path, spec)

    frozen_manifest = {
        "protocol": spec["protocol_version"],
        "frozen_utc": datetime.now(timezone.utc).isoformat(),
        "sources_sha256": source_hashes,
        "inputs_sha256": input_hashes,
        "generated_analysis_spec_sha256": sha256_file(analysis_spec_path),
        "model_fitting_seed_range": [fitting_seeds.start, fitting_seeds.stop - 1],
        "confirmation_seed_range": [confirmation_seeds.start, confirmation_seeds.stop - 1],
        "model_fitting_cell_ids": [cell["cell_id"] for cell in fitting_cells],
        "confirmation_cell_ids": [cell["cell_id"] for cell in confirmation_cells],
        "model_fitting_assigned_paths": expected_fit_paths,
        "confirmation_assigned_paths": expected_test_paths,
    }
    freeze_path = output_dir / "frozen_protocol_manifest.json"
    freeze_path.write_text(json.dumps(frozen_manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    path_file = output_dir / "prediction_cases.csv.gz"
    raw, zipped, text_handle, writer = deterministic_gzip_writer(path_file)
    path_counts = {"model_fitting": 0, "confirmation": 0}
    eligible_counts = {"model_fitting": 0, "confirmation": 0}
    departures = {"model_fitting": 0, "confirmation": 0}
    cached_configs = {cell["cell_id"]: factor_config(model, cell) for cell in cells}
    start_time = time.monotonic()

    try:
        for stage, seeds, chosen_cells, split in (
            ("model_fitting", fitting_seeds, fitting_cells, "model_fitting"),
            ("confirmation", confirmation_seeds, confirmation_cells, "confirmation"),
        ):
            for seed_index, seed in enumerate(seeds, start=1):
                schedule = make_noise_schedule(model, seed)
                for cell in chosen_cells:
                    cell_config = cached_configs[cell["cell_id"]]
                    rows, _summary = run_condition(
                        cell_config,
                        float(cell["shock_log_return"]),
                        seed,
                        cell["cell_id"],
                        float(cell["capacity_fraction"]),
                        bool(cell["adaptive_lp"]),
                        schedule,
                        capacity_reference=str(cell["capacity_reference"]),
                    )
                    record = path_record(stage, split, seed, cell, rows, cell_config)
                    writer.writerow(record)
                    path_counts[stage] += 1
                    eligible_counts[stage] += int(record["eligible_5tick"])
                    departures[stage] += int(record["unconditional_5tick_departure"])
                if seed_index % 25 == 0:
                    print(f"{stage}: completed {seed_index}/{len(seeds)} seed schedules", flush=True)
    finally:
        text_handle.flush()
        text_handle.detach()
        zipped.close()
        raw.close()

    if path_counts["model_fitting"] != expected_fit_paths or path_counts["confirmation"] != expected_test_paths:
        raise ValueError(f"assigned path count mismatch: {path_counts}")
    if eligible_counts["model_fitting"] == 0 or eligible_counts["confirmation"] == 0:
        raise ValueError("no qualifying five-tick recovery cases in one or both stages")

    manifest = {
        "run_id": run_id,
        "protocol": spec["protocol_version"],
        "created_utc": datetime.now(timezone.utc).isoformat(),
        "model_version": model["model_version"],
        "runtime": {"python": sys.version, "platform": platform.platform()},
        "sources_sha256": source_hashes,
        "inputs_sha256": input_hashes,
        "generated_analysis_spec_sha256": sha256_file(analysis_spec_path),
        "frozen_protocol_manifest_sha256": sha256_file(freeze_path),
        "cell_assignment": {
            "confirmation_ids": [cell["cell_id"] for cell in confirmation_cells],
            "model_fitting_ids": [cell["cell_id"] for cell in fitting_cells],
            "factor_levels_present_in_both_sets": True,
        },
        "seed_ranges": {
            "model_fitting": [fitting_seeds.start, fitting_seeds.stop - 1],
            "confirmation": [confirmation_seeds.start, confirmation_seeds.stop - 1],
        },
        "path_counts": path_counts,
        "eligible_five_tick_recovery_paths": eligible_counts,
        "unconditional_five_tick_departure_counts": departures,
        "recovery_coverage": {
            stage: eligible_counts[stage] / path_counts[stage]
            for stage in path_counts
        },
        "prediction_cases_csv_gz": {
            "rows": sum(path_counts.values()),
            "sha256": sha256_file(path_file),
            "bytewise_reproducible_gzip": True,
        },
        "elapsed_seconds": round(time.monotonic() - start_time, 3),
    }
    (output_dir / "run_manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"run: {run_id}")
    print(f"paths: {path_counts}; eligible: {eligible_counts}; departures: {departures}")
    print(f"output: {output_dir}")


if __name__ == "__main__":
    main()
