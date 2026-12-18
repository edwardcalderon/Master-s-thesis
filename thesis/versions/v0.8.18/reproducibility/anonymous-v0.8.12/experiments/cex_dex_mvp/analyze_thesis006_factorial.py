#!/usr/bin/env python3
"""Run the frozen THESIS-006 factorial robustness analysis by seed stage."""
from __future__ import annotations

import argparse
import copy
import csv
import gzip
import hashlib
import itertools
import json
import math
import platform
import shutil
import statistics
import subprocess
import time
from datetime import datetime, timezone
from pathlib import Path

from abm import make_noise_schedule, run_condition, validate
from confirm import scaled_config

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
MODEL_PATH = HERE / "abm_config.json"
CONFIG_PATH = HERE / "thesis006_factorial_config.json"
PROTOCOL_PATH = HERE / "THESIS_006_FACTORIAL_PROTOCOL_0.8.6-r1.md"
DEFAULT_OUTPUT = HERE / "output/thesis006-factorial"

FACTOR_KEYS = (
    "depth_scale",
    "capacity_fraction",
    "capacity_reference",
    "order_scaling",
    "panic_enabled",
    "adaptive_lp",
    "shock_log_return",
    "band_tolerance",
)
OUTCOMES = (
    "integrated_excess_tracking_error",
    "maximum_absolute_tracking_error",
    "maximum_absolute_price_response",
    "sustained_return",
    "recovered_with_followup",
    "unconditional_later_departure",
    "lp_withdrawal",
    "panic_orders",
    "capital_limited_orders",
    "mean_abs_normalized_flow_pressure",
)

MAIN_CONTRASTS = (
    ("capacity_fraction", 0.005, 0.03),
    ("adaptive_lp", False, True),
    ("capacity_reference", "current_reserves", "initial_reserves"),
    ("order_scaling", "fixed_absolute", "reserve_proportional"),
    ("panic_enabled", False, True),
    ("depth_scale", 0.5, 2.0),
    ("band_tolerance", 0.003, 0.01),
    ("shock_log_return", -0.015, -0.1),
)
INTERACTIONS = (
    ("capacity_x_lp", "capacity_fraction", 0.005, 0.03, "adaptive_lp", False, True),
    ("depth_x_order_scaling", "depth_scale", 0.5, 2.0, "order_scaling", "fixed_absolute", "reserve_proportional"),
    ("depth_x_capacity_reference", "depth_scale", 0.5, 2.0, "capacity_reference", "current_reserves", "initial_reserves"),
    ("panic_x_capacity", "capacity_fraction", 0.005, 0.03, "panic_enabled", False, True),
)


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def factorial_cells(config: dict) -> list[dict]:
    values = [
        config["depth_scales"],
        config["capacity_fractions"],
        config["capacity_references"],
        config["order_scaling"],
        config["panic_enabled"],
        config["adaptive_lp"],
        config["shock_log_returns"],
        config["band_tolerances"],
    ]
    cells = []
    for index, combination in enumerate(itertools.product(*values)):
        cells.append({"cell_id": f"c{index + 1:03d}", **dict(zip(FACTOR_KEYS, combination))})
    return cells


def selected_seeds(config: dict, stage: str) -> range:
    if stage == "development":
        start = int(config["development_seed_start"])
        count = int(config["development_seed_count"])
    elif stage == "confirmation":
        start = int(config["confirmation_seed_start"])
        count = int(config["confirmation_seed_count"])
    else:
        raise ValueError(f"unknown stage: {stage}")
    end = start + count
    for forbidden_start, forbidden_end in config["forbidden_seed_ranges"]:
        if start < int(forbidden_end) and int(forbidden_start) < end:
            raise ValueError(f"{stage} seeds overlap frozen range {forbidden_start}–{forbidden_end - 1}")
    return range(start, end)


def factor_config(model: dict, cell: dict) -> dict:
    depth = float(cell["depth_scale"])
    if cell["order_scaling"] == "fixed_absolute":
        config = scaled_config(model, depth)
    elif cell["order_scaling"] == "reserve_proportional":
        config = copy.deepcopy(model)
        config["initial_reserve_x"] = float(model["initial_reserve_x"]) * depth
        config["initial_reserve_y"] = float(model["initial_reserve_y"]) * depth
    else:
        raise ValueError(f"unknown order-scaling level: {cell['order_scaling']}")
    config["no_arbitrage_band_log"] = float(cell["band_tolerance"])
    if not bool(cell["panic_enabled"]):
        config["trend_panic_trader"]["panic_max_orders_per_run"] = 0
    validate(config)
    return config


def path_outcomes(rows: list[dict], summary: dict, band: float) -> dict[str, float | int | None]:
    post = [row for row in rows if int(row["tick"]) >= 1]
    errors = [abs(float(row["log_error"])) for row in post]
    return_pairs = zip(post, post[1:])
    confirmation_tick = next(
        (
            int(following["tick"])
            for current, following in return_pairs
            if int(following["tick"]) == int(current["tick"]) + 1
            and abs(float(current["log_error"])) <= band + 1e-12
            and abs(float(following["log_error"])) <= band + 1e-12
        ),
        None,
    )
    followup = [row for row in post if confirmation_tick is not None and int(row["tick"]) > confirmation_tick]
    later_departure = int(
        bool(followup)
        and any(abs(float(row["log_error"])) > band + 1e-12 for row in followup)
    )
    initial_price = float(rows[0]["dex_price"])
    return {
        "integrated_excess_tracking_error": sum(max(error - band, 0.0) for error in errors),
        "maximum_absolute_tracking_error": max(errors, default=0.0),
        "maximum_absolute_price_response": max(
            (abs(math.log(float(row["dex_price"]) / initial_price)) for row in post),
            default=0.0,
        ),
        "sustained_return": int(confirmation_tick is not None),
        "confirmation_tick": confirmation_tick,
        "recovered_with_followup": int(bool(followup)),
        "unconditional_later_departure": later_departure,
        "conditional_later_departure": later_departure if followup else "",
        "post_recovery_followup_ticks": len(followup),
        "lp_withdrawal": int(bool(summary["lp_withdrawal_applied"])),
        "lp_withdrawal_tick": summary["lp_withdrawal_tick"] if summary["lp_withdrawal_tick"] is not None else "",
        "panic_orders": int(summary["panic_orders"]),
        "capital_limited_orders": int(summary["capital_limited_orders"]),
        "minimum_geometric_depth": float(summary["minimum_geometric_depth"]),
        "ending_geometric_depth": float(summary["ending_geometric_depth"]),
        "mean_abs_normalized_flow_pressure": statistics.mean(
            abs(float(row["normalized_net_buy_pressure_z"])) for row in post
        ),
    }


def make_student_critical(n: int, confidence: float) -> float:
    """Cornish–Fisher approximation to the two-sided Student-t critical value."""
    if n < 2:
        raise ValueError("at least two paired seeds are required for intervals")
    z = statistics.NormalDist().inv_cdf(0.5 + confidence / 2.0)
    degrees = n - 1
    z2 = z * z
    return (
        z
        + (z**3 + z) / (4.0 * degrees)
        + (5.0 * z**5 + 16.0 * z**3 + 3.0 * z) / (96.0 * degrees**2)
        + (3.0 * z**7 + 19.0 * z**5 + 17.0 * z**3 - 15.0 * z) / (384.0 * degrees**3)
    )


def mean_interval(values: list[float], confidence: float) -> tuple[float, float, float]:
    mean = statistics.mean(values)
    if len(values) == 1:
        return mean, math.nan, math.nan
    half = make_student_critical(len(values), confidence) * statistics.stdev(values) / math.sqrt(len(values))
    return mean, mean - half, mean + half


def wilson_interval(successes: int, n: int, confidence: float) -> tuple[float, float]:
    if n == 0:
        return math.nan, math.nan
    z = statistics.NormalDist().inv_cdf(0.5 + confidence / 2.0)
    proportion = successes / n
    denominator = 1 + z * z / n
    center = (proportion + z * z / (2 * n)) / denominator
    half = z * math.sqrt(proportion * (1 - proportion) / n + z * z / (4 * n * n)) / denominator
    return max(0.0, center - half), min(1.0, center + half)


def write_csv(path: Path, rows: list[dict], fields: list[str] | None = None) -> None:
    if not rows:
        raise ValueError(f"cannot write empty CSV: {path}")
    fields = fields or list(rows[0])
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def open_deterministic_gzip_csv(path: Path, fields: list[str]):
    """Return a deterministic gzip CSV writer with a zeroed gzip timestamp."""
    path.parent.mkdir(parents=True, exist_ok=True)
    raw = path.open("wb")
    zipped = gzip.GzipFile(fileobj=raw, mode="wb", filename="", mtime=0)
    import io

    text_handle = io.TextIOWrapper(zipped, encoding="utf-8", newline="")
    writer = csv.DictWriter(text_handle, fieldnames=fields, extrasaction="ignore")
    writer.writeheader()
    return raw, zipped, text_handle, writer


def cell_tuple(cell: dict) -> tuple:
    return tuple(cell[key] for key in FACTOR_KEYS)


def marginal_pairs(
    seed_values: list[list[tuple[float, ...]]],
    cells: list[dict],
    cell_indices: dict[tuple, int],
    levels: dict[str, list],
    factor: str,
    level_a,
    level_b,
    outcome_index: int,
) -> list[float]:
    other_factors = [key for key in FACTOR_KEYS if key != factor]
    paired = []
    for values_by_cell in seed_values:
        differences = []
        for other_values in itertools.product(*(levels[key] for key in other_factors)):
            base = dict(zip(other_factors, other_values))
            key_a = {**base, factor: level_a}
            key_b = {**base, factor: level_b}
            a = values_by_cell[cell_indices[tuple(key_a[key] for key in FACTOR_KEYS)]][outcome_index]
            b = values_by_cell[cell_indices[tuple(key_b[key] for key in FACTOR_KEYS)]][outcome_index]
            differences.append(b - a)
        paired.append(statistics.mean(differences))
    return paired


def interaction_pairs(
    seed_values: list[list[tuple[float, ...]]],
    cell_indices: dict[tuple, int],
    levels: dict[str, list],
    factor_a: str,
    a0,
    a1,
    factor_b: str,
    b0,
    b1,
    outcome_index: int,
) -> list[float]:
    other_factors = [key for key in FACTOR_KEYS if key not in (factor_a, factor_b)]
    paired = []
    for values_by_cell in seed_values:
        differences = []
        for other_values in itertools.product(*(levels[key] for key in other_factors)):
            base = dict(zip(other_factors, other_values))

            def at(level_a, level_b):
                point = {**base, factor_a: level_a, factor_b: level_b}
                index = cell_indices[tuple(point[key] for key in FACTOR_KEYS)]
                return values_by_cell[index][outcome_index]

            differences.append((at(a1, b1) - at(a0, b1)) - (at(a1, b0) - at(a0, b0)))
        paired.append(statistics.mean(differences))
    return paired


def summarize_cells(cells: list[dict], cell_values: list[list[tuple[float, ...]]], config: dict) -> list[dict]:
    confidence = float(config["confidence_level"])
    indexes = {outcome: OUTCOMES.index(outcome) for outcome in OUTCOMES}
    summaries = []
    for cell, values in zip(cells, cell_values):
        result = {**cell, "runs": len(values)}
        for outcome in OUTCOMES:
            numbers = [row[indexes[outcome]] for row in values]
            mean, low, high = mean_interval(numbers, confidence)
            result[f"mean_{outcome}"] = mean
            result[f"ci95_{outcome}_low"] = low
            result[f"ci95_{outcome}_high"] = high
        recovered = int(sum(row[indexes["recovered_with_followup"]] for row in values))
        departures = int(sum(row[indexes["unconditional_later_departure"]] for row in values))
        rec_low, rec_high = wilson_interval(recovered, len(values), confidence)
        dep_low, dep_high = wilson_interval(departures, len(values), confidence)
        conditional_departures = sum(
            int(row[indexes["unconditional_later_departure"]])
            for row in values
            if row[indexes["recovered_with_followup"]]
        )
        result.update(
            recovery_with_followup_count=recovered,
            recovery_with_followup_rate=recovered / len(values),
            recovery_with_followup_wilson95_low=rec_low,
            recovery_with_followup_wilson95_high=rec_high,
            unconditional_later_departure_count=departures,
            unconditional_later_departure_rate=departures / len(values),
            unconditional_later_departure_wilson95_low=dep_low,
            unconditional_later_departure_wilson95_high=dep_high,
            conditional_later_departures=conditional_departures,
            conditional_later_departure_rate=(conditional_departures / recovered if recovered else ""),
        )
        summaries.append(result)
    return summaries


def contrast_outputs(seed_values: list[list[tuple[float, ...]]], cells: list[dict], config: dict):
    levels = {key: sorted({cell[key] for cell in cells}, key=lambda item: (str(type(item)), item)) for key in FACTOR_KEYS}
    cell_indices = {cell_tuple(cell): index for index, cell in enumerate(cells)}
    contrast_rows = []
    estimates = []
    for name, level_a, level_b in MAIN_CONTRASTS:
        for outcome_index, outcome in enumerate(OUTCOMES):
            paired = marginal_pairs(seed_values, cells, cell_indices, levels, name, level_a, level_b, outcome_index)
            for seed_index, value in enumerate(paired):
                contrast_rows.append({
                    "contrast_id": f"main_{name}", "contrast_type": "marginal_main_effect",
                    "factor": name, "level_a": str(level_a), "level_b": str(level_b),
                    "outcome": outcome, "seed_index": seed_index,
                    "seed": int(config["confirmation_seed_start"]) + seed_index,
                    "paired_difference_b_minus_a": value,
                })
            mean, low, high = mean_interval(paired, float(config["confidence_level"]))
            estimates.append({
                "contrast_id": f"main_{name}", "contrast_type": "marginal_main_effect",
                "factor": name, "level_a": str(level_a), "level_b": str(level_b),
                "outcome": outcome, "paired_seed_count": len(paired),
                "mean_paired_difference_b_minus_a": mean,
                "ci95_low": low, "ci95_high": high,
            })

    for interaction in INTERACTIONS:
        interaction_name, factor_a, a0, a1, factor_b, b0, b1 = interaction
        for outcome_index, outcome in enumerate(OUTCOMES):
            paired = interaction_pairs(
                seed_values, cell_indices, levels, factor_a, a0, a1, factor_b, b0, b1, outcome_index
            )
            for seed_index, value in enumerate(paired):
                contrast_rows.append({
                    "contrast_id": interaction_name, "contrast_type": "difference_in_differences",
                    "factor": f"{factor_a} x {factor_b}",
                    "level_a": f"{factor_a}={a0};{factor_b}={b0}",
                    "level_b": f"{factor_a}={a1};{factor_b}={b1}",
                    "outcome": outcome, "seed_index": seed_index,
                    "seed": int(config["confirmation_seed_start"]) + seed_index,
                    "paired_difference_b_minus_a": value,
                })
            mean, low, high = mean_interval(paired, float(config["confidence_level"]))
            estimates.append({
                "contrast_id": interaction_name, "contrast_type": "difference_in_differences",
                "factor": f"{factor_a} x {factor_b}",
                "level_a": f"{factor_a}={a0};{factor_b}={b0}",
                "level_b": f"{factor_a}={a1};{factor_b}={b1}",
                "outcome": outcome, "paired_seed_count": len(paired),
                "mean_paired_difference_b_minus_a": mean,
                "ci95_low": low, "ci95_high": high,
            })
    return contrast_rows, estimates


def execute(stage: str, output_root: Path) -> Path:
    started = time.monotonic()
    spec = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    model = json.loads(MODEL_PATH.read_text(encoding="utf-8"))
    seeds = selected_seeds(spec, stage)
    development_seeds = selected_seeds(spec, "development")
    confirmation_seeds = selected_seeds(spec, "confirmation")
    if set(development_seeds).intersection(confirmation_seeds):
        raise ValueError("development and confirmation seed ranges overlap")
    cells = factorial_cells(spec)
    if len(cells) != int(spec["expected_factorial_cells"]):
        raise ValueError(f"expected 576 unique factorial cells, found {len(cells)}")
    if len({cell_tuple(cell) for cell in cells}) != len(cells):
        raise ValueError("factor specification contains duplicate design cells")
    expected_paths = int(spec[f"expected_{stage}_paths"])
    if len(seeds) * len(cells) != expected_paths:
        raise ValueError(f"expected {expected_paths} {stage} paths, got {len(seeds) * len(cells)}")
    if model["model_version"] != spec["model_version"]:
        raise ValueError("protocol model version does not match abm_config.json")

    inputs = (CONFIG_PATH, MODEL_PATH, PROTOCOL_PATH)
    sources = (Path(__file__), HERE / "abm.py", HERE / "confirm.py")
    input_hashes = {str(path.relative_to(ROOT)): sha256_file(path) for path in inputs}
    source_hashes = {str(path.relative_to(ROOT)): sha256_file(path) for path in sources}
    material = json.dumps({"inputs": input_hashes, "sources": source_hashes}, sort_keys=True).encode("utf-8")
    run_id = "cex-dex-thesis006-factorial-" + hashlib.sha256(material).hexdigest()[:12]
    run_dir = output_root.resolve() / f"{run_id}-{stage}-{datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S')}Z"
    run_dir.mkdir(parents=True, exist_ok=False)
    shutil.copy2(CONFIG_PATH, run_dir / CONFIG_PATH.name)
    shutil.copy2(PROTOCOL_PATH, run_dir / PROTOCOL_PATH.name)
    shutil.copy2(MODEL_PATH, run_dir / MODEL_PATH.name)

    path_file = run_dir / "path_summary.csv.gz"
    path_fields = ["stage", "seed", *FACTOR_KEYS, *OUTCOMES, "confirmation_tick",
                   "conditional_later_departure", "post_recovery_followup_ticks",
                   "lp_withdrawal_tick", "minimum_geometric_depth", "ending_geometric_depth"]
    raw, zipped, text_handle, writer = open_deterministic_gzip_csv(path_file, path_fields)
    cell_values: list[list[tuple[float, ...]]] = [[] for _ in cells]
    seed_values: list[list[tuple[float, ...]]] = []
    cell_configs = [factor_config(model, cell) for cell in cells]
    run_count = 0
    confidence = float(spec["confidence_level"])
    for seed in seeds:
        schedule = make_noise_schedule(model, int(seed))
        per_seed: list[tuple[float, ...] | None] = [None] * len(cells)
        for cell_index, (cell, config) in enumerate(zip(cells, cell_configs)):
            scenario = "E3-adaptive-lp-high-arb" if cell["adaptive_lp"] else "E1-arb-high-static"
            rows, summary = run_condition(
                config,
                float(cell["shock_log_return"]),
                int(seed),
                scenario,
                float(cell["capacity_fraction"]),
                bool(cell["adaptive_lp"]),
                schedule,
                capacity_reference=str(cell["capacity_reference"]),
            )
            outcome = path_outcomes(rows, summary, float(cell["band_tolerance"]))
            numeric = tuple(float(outcome[key]) for key in OUTCOMES)
            per_seed[cell_index] = numeric
            cell_values[cell_index].append(numeric)
            writer.writerow({"stage": stage, "seed": seed, **cell, **outcome})
            run_count += 1
        if any(value is None for value in per_seed):
            raise AssertionError(f"seed {seed} did not complete all factorial cells")
        seed_values.append([value for value in per_seed if value is not None])
    text_handle.flush()
    text_handle.close()
    zipped.close()
    raw.close()

    if run_count != expected_paths:
        raise AssertionError(f"expected {expected_paths} completed paths; got {run_count}")
    if any(len(values) != len(seeds) for values in cell_values):
        raise AssertionError("at least one factorial cell has incomplete seed support")
    cell_summaries = summarize_cells(cells, cell_values, spec)
    write_csv(run_dir / "cell_summary.csv", cell_summaries)
    if stage == "confirmation":
        seed_contrasts, contrast_estimates = contrast_outputs(seed_values, cells, spec)
        write_csv(run_dir / "seed_contrasts.csv", seed_contrasts)
        write_csv(run_dir / "contrast_estimates.csv", contrast_estimates)

    outputs = sorted(path for path in run_dir.iterdir() if path.is_file())
    try:
        git_result = subprocess.run(
            ["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True, check=False
        )
        git_commit = git_result.stdout.strip() if git_result.returncode == 0 else None
    except OSError:
        git_commit = None

    manifest = {
        "run_id": run_id,
        "stage": stage,
        "protocol_version": spec["protocol_version"],
        "analysis_version": spec["analysis_version"],
        "model_version": model["model_version"],
        "factorial_cell_count": len(cells),
        "seed_range_inclusive": [seeds.start, seeds.stop - 1],
        "seed_count": len(seeds),
        "independent_unit": "paired seed; same pre-generated noise schedule across cells",
        "path_count": run_count,
        "development_stage_excluded_from_reported_estimates": True,
        "reported_estimates_use_confirmation_stage_only": stage == "confirmation",
        "primary_outcomes": list(spec["primary_outcomes"]),
        "confidence_level": confidence,
        "interval_note": "descriptive paired-seed t intervals and cell-level Wilson intervals; no significance-only claims",
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "python_version": platform.python_version(),
        "platform": platform.platform(),
        "duration_seconds": time.monotonic() - started,
        "inputs_sha256": input_hashes,
        "sources_sha256": source_hashes,
        "outputs_sha256": {path.name: sha256_file(path) for path in outputs},
        "git_commit": git_commit,
    }
    (run_dir / "run_manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    return run_dir


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--stage", choices=("development", "confirmation"), required=True)
    parser.add_argument("--output-root", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    print(execute(args.stage, args.output_root))


if __name__ == "__main__":
    main()
