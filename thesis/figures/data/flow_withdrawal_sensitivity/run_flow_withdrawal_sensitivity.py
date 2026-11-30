#!/usr/bin/env python3
"""Run the frozen stochastic-flow and LP-withdrawal sensitivity experiment."""
from __future__ import annotations

import argparse
import copy
import csv
import gzip
import hashlib
import io
import itertools
import json
import math
import platform
import statistics
from contextlib import contextmanager
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from abm import make_noise_schedule, run_condition, validate
from confirm import scaled_config
from run import git_context, sha256_bytes

HERE = Path(__file__).resolve().parent
DEFAULT_CONFIG = HERE / "flow_withdrawal_sensitivity_config_0.8.9-r3.json"
DEFAULT_MODEL = HERE / "abm_config.json"
DEFAULT_OUTPUT = HERE / "output" / "flow_withdrawal_sensitivity"
PROTOCOL = HERE / "FLOW_WITHDRAWAL_SENSITIVITY_PROTOCOL_0.8.9-r3.md"
T_CRITICAL_DF_299 = 1.967929669
FACTORS = (
    "noise_activity_probability",
    "lp_policy",
    "lp_trigger",
    "depth_scale",
    "capacity_fraction",
    "shock_log_return",
    "panic_enabled",
)
PATH_FIELDS = (
    "stage", "seed", "scenario", *FACTORS,
    "maximum_absolute_log_error", "integrated_absolute_excess_error",
    "sustained_return", "recovery_confirm_tick", "five_tick_followup_eligible",
    "unconditional_five_tick_departure", "any_later_departure",
    "conditional_five_tick_departure", "lp_withdrawal_applied", "lp_withdrawal_tick",
    "noise_orders", "trend_orders", "panic_orders", "arbitrage_orders",
    "capital_limited_orders", "mean_abs_realized_signed_flow_z",
    "max_abs_realized_signed_flow_z", "cumulative_realized_signed_flow_z",
    "mean_arbitrage_capacity_utilization", "max_arbitrage_capacity_utilization",
    "minimum_geometric_depth", "system_x_conservation_error",
    "system_y_conservation_error", "flow_z_at_recovery",
    "active_reserve_x_before_arbitrage_at_recovery",
    "active_reserve_y_before_arbitrage_at_recovery",
    "error_before_arbitrage_at_recovery", "capacity_available_at_recovery",
    "capacity_used_at_recovery",
)
MEASURES = (
    "maximum_absolute_log_error",
    "integrated_absolute_excess_error",
    "sustained_return",
    "unconditional_five_tick_departure",
)
EVENT_FIELDS = (
    "seed",
    "scenario",
    *FACTORS,
    "event_landmark",
    "tick",
    "event",
    "cex_price",
    "cex_log_return",
    "dex_price",
    "reserve_x",
    "reserve_y",
    "log_error",
    "excess_error",
    "normalized_net_buy_pressure_z",
    "noise_order_side",
    "noise_order_requested",
    "noise_order_input",
    "trend_order_side",
    "trend_order_requested",
    "trend_order_input",
    "panic_order_fired",
    "lp_withdrawal_applied",
    "arbitrage_event",
    "arbitrage_candidate_side",
    "active_reserve_x_before_arbitrage",
    "active_reserve_y_before_arbitrage",
    "log_error_before_arbitrage",
    "arbitrage_effective_capacity_fraction",
    "arbitrage_available_input_capacity",
    "arbitrage_order_requested",
    "arbitrage_order_input_used",
)


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def make_design(config: dict[str, Any]):
    policies = config["withdrawal_policies"]
    design = itertools.product(
        config["noise_activity_probabilities"],
        policies,
        config["depth_scales"],
        config["capacity_fractions"],
        config["shock_log_returns"],
        config["panic_enabled"],
    )
    for probability, policy, depth, capacity, shock, panic in design:
        lp_trigger = policy["trigger"]
        yield {
            "noise_activity_probability": float(probability),
            "lp_policy": str(policy["name"]),
            "lp_trigger": "" if lp_trigger is None else float(lp_trigger),
            "adaptive_lp": bool(policy["adaptive_lp"]),
            "depth_scale": float(depth),
            "capacity_fraction": float(capacity),
            "shock_log_return": float(shock),
            "panic_enabled": bool(panic),
        }


def validate_inputs(config: dict[str, Any], model: dict[str, Any]) -> list[dict[str, Any]]:
    cells = list(make_design(config))
    if len(cells) != int(config["expected_factorial_cells"]):
        raise ValueError(f"expected 432 cells, got {len(cells)}")
    if len({tuple(cell[name] for name in FACTORS) for cell in cells}) != len(cells):
        raise ValueError("factorial contains duplicate cells")
    if int(model["horizon_ticks"]) != int(config["horizon_ticks"]):
        raise ValueError("model horizon differs from frozen protocol")
    if int(model["sustained_band_ticks"]) != int(config["sustained_band_ticks"]):
        raise ValueError("sustained-return rule differs from frozen protocol")
    if not math.isclose(float(model["no_arbitrage_band_log"]), 0.003, abs_tol=1e-15):
        raise ValueError("band differs from frozen 0.003 protocol value")
    dev = set(range(int(config["development_seed_start"]), int(config["development_seed_start"]) + int(config["development_seed_count"])))
    conf = set(range(int(config["confirmation_seed_start"]), int(config["confirmation_seed_start"]) + int(config["confirmation_seed_count"])))
    if dev & conf or len(dev) != 100 or len(conf) != 300:
        raise ValueError("seed stages overlap or have incorrect sizes")
    for start, stop in config["forbidden_seed_ranges"]:
        if any(start <= seed < stop for seed in dev | conf):
            raise ValueError(f"new seed range overlaps forbidden range [{start}, {stop})")
    expected_dev = len(cells) * len(dev)
    expected_conf = len(cells) * len(conf)
    if expected_dev != int(config["expected_development_paths"]):
        raise ValueError("development path count does not match frozen design")
    if expected_conf != int(config["expected_confirmation_paths"]):
        raise ValueError("confirmation path count does not match frozen design")
    return cells


def cell_config(model: dict[str, Any], cell: dict[str, Any]) -> dict[str, Any]:
    config = scaled_config(model, cell["depth_scale"])
    config["noise_trader"]["activity_probability"] = cell["noise_activity_probability"]
    config["noise_trader"]["order_fraction_of_initial_reserve"] = (
        float(model["noise_trader"]["order_fraction_of_initial_reserve"])
        / cell["depth_scale"]
    )
    config["arbitrage_capacity_fractions"] = {
        "off": 0.0,
        "low": cell["capacity_fraction"],
        "high": cell["capacity_fraction"],
    }
    config["liquidity_provider"]["adaptive_lp_trigger_log_error"] = (
        float(cell["lp_trigger"]) if cell["lp_trigger"] != "" else 0.02
    )
    policy = cell["lp_policy"]
    if policy.startswith("withdraw_"):
        config["liquidity_provider"]["adaptive_lp_trigger_log_error"] = float(policy.split("_", 1)[1])
    if not cell["panic_enabled"]:
        config["trend_panic_trader"]["panic_max_orders_per_run"] = 0
    validate(config)
    return config


def row_scenario(cell: dict[str, Any]) -> str:
    return (
        f"p{cell['noise_activity_probability']:.2f}_lp{cell['lp_policy']}"
        f"_d{cell['depth_scale']:.1f}_c{cell['capacity_fraction']:.3f}"
        f"_s{cell['shock_log_return']:.3f}_panic{int(cell['panic_enabled'])}"
    )


def analyze_path(rows: list[dict[str, Any]], summary: dict[str, Any], config: dict[str, Any], cell: dict[str, Any], seed: int, stage: str):
    ticks = sorted((row for row in rows if int(row["tick"]) > 0), key=lambda row: int(row["tick"]))
    band = float(config["no_arbitrage_band_log"])
    tolerance = float(config["band_tolerance"])
    recovery_confirm_tick: int | None = None
    for previous, current in zip(ticks, ticks[1:]):
        if (
            int(current["tick"]) == int(previous["tick"]) + 1
            and abs(float(previous["log_error"])) <= band + tolerance
            and abs(float(current["log_error"])) <= band + tolerance
        ):
            recovery_confirm_tick = int(current["tick"])
            break
    followup = int(config["five_tick_followup"])
    eligible = recovery_confirm_tick is not None and recovery_confirm_tick + followup <= int(config["horizon_ticks"])
    follow_ticks = []
    later_ticks = []
    if recovery_confirm_tick is not None:
        later_ticks = [row for row in ticks if int(row["tick"]) > recovery_confirm_tick]
        if eligible:
            follow_ticks = [row for row in ticks if recovery_confirm_tick < int(row["tick"]) <= recovery_confirm_tick + followup]
    departure5 = int(eligible and any(abs(float(row["log_error"])) > band + tolerance for row in follow_ticks))
    any_later = int(recovery_confirm_tick is not None and any(abs(float(row["log_error"])) > band + tolerance for row in later_ticks))
    flow = [float(row["normalized_net_buy_pressure_z"] or 0.0) for row in ticks]
    capacity_utilization = [
        float(row["arbitrage_order_input_used"] or 0.0) / float(row["arbitrage_available_input_capacity"])
        for row in ticks
        if float(row["arbitrage_available_input_capacity"] or 0.0) > 0.0
    ]
    path = {
        "stage": stage,
        "seed": seed,
        "scenario": row_scenario(cell),
        **{name: cell[name] for name in FACTORS},
        "maximum_absolute_log_error": float(summary["maximum_absolute_log_error"]),
        "integrated_absolute_excess_error": sum(abs(float(row["excess_error"])) for row in ticks),
        "sustained_return": int(recovery_confirm_tick is not None),
        "recovery_confirm_tick": recovery_confirm_tick if recovery_confirm_tick is not None else "",
        "five_tick_followup_eligible": int(eligible),
        "unconditional_five_tick_departure": departure5,
        "any_later_departure": any_later,
        "conditional_five_tick_departure": departure5 if eligible else "",
        "lp_withdrawal_applied": int(bool(summary["lp_withdrawal_applied"])),
        "lp_withdrawal_tick": summary["lp_withdrawal_tick"] if summary["lp_withdrawal_tick"] is not None else "",
        "noise_orders": int(summary["noise_orders"]),
        "trend_orders": int(summary["trend_orders"]),
        "panic_orders": int(summary["panic_orders"]),
        "arbitrage_orders": int(summary["arbitrage_orders"]),
        "capital_limited_orders": int(summary["capital_limited_orders"]),
        "mean_abs_realized_signed_flow_z": statistics.mean(abs(value) for value in flow) if flow else 0.0,
        "max_abs_realized_signed_flow_z": max((abs(value) for value in flow), default=0.0),
        "cumulative_realized_signed_flow_z": sum(flow),
        "mean_arbitrage_capacity_utilization": statistics.mean(capacity_utilization) if capacity_utilization else "",
        "max_arbitrage_capacity_utilization": max(capacity_utilization, default=""),
        "minimum_geometric_depth": float(summary["minimum_geometric_depth"]),
        "system_x_conservation_error": float(summary["system_x_conservation_error"]),
        "system_y_conservation_error": float(summary["system_y_conservation_error"]),
    }
    recovery_row = next((row for row in ticks if recovery_confirm_tick is not None and int(row["tick"]) == recovery_confirm_tick), None)
    if recovery_row:
        path["flow_z_at_recovery"] = float(recovery_row["normalized_net_buy_pressure_z"] or 0.0)
        path["active_reserve_x_before_arbitrage_at_recovery"] = recovery_row["active_reserve_x_before_arbitrage"]
        path["active_reserve_y_before_arbitrage_at_recovery"] = recovery_row["active_reserve_y_before_arbitrage"]
        path["error_before_arbitrage_at_recovery"] = recovery_row["log_error_before_arbitrage"]
        path["capacity_available_at_recovery"] = recovery_row["arbitrage_available_input_capacity"]
        path["capacity_used_at_recovery"] = recovery_row["arbitrage_order_input_used"]
    else:
        for name in (
            "flow_z_at_recovery",
            "active_reserve_x_before_arbitrage_at_recovery",
            "active_reserve_y_before_arbitrage_at_recovery",
            "error_before_arbitrage_at_recovery",
            "capacity_available_at_recovery",
            "capacity_used_at_recovery",
        ):
            path[name] = ""
    return path, ticks, recovery_confirm_tick, eligible, follow_ticks


def snapshots(path: dict[str, Any], ticks: list[dict[str, Any]], recovery_tick: int | None, eligible: bool, follow_ticks: list[dict[str, Any]]) -> list[dict[str, Any]]:
    by_tick = {int(row["tick"]): row for row in ticks}
    selected: list[tuple[str, dict[str, Any]]] = []
    if 1 in by_tick:
        selected.append(("post_shock", by_tick[1]))
    withdrawal = next((row for row in ticks if row["lp_withdrawal_applied"]), None)
    if withdrawal:
        selected.append(("lp_withdrawal", withdrawal))
    if recovery_tick is not None and recovery_tick in by_tick:
        selected.append(("confirmed_sustained_return", by_tick[recovery_tick]))
    first_departure = next((row for row in follow_ticks if abs(float(row["log_error"])) > 0.003 + 1e-12), None) if eligible else None
    if first_departure:
        selected.append(("first_five_tick_departure", first_departure))
    output = []
    for landmark, row in selected:
        item = {
            "seed": path["seed"],
            "scenario": path["scenario"],
            **{name: path[name] for name in FACTORS},
            "event_landmark": landmark,
        }
        item.update({field: row.get(field, "") for field in EVENT_FIELDS if field not in item})
        output.append(item)
    return output


def update_mean_variance(state: dict[str, Any], value: float) -> None:
    state["n"] += 1
    delta = value - state["mean"]
    state["mean"] += delta / state["n"]
    state["m2"] += delta * (value - state["mean"])


def add_seed_contrasts(seed_values: dict[tuple[Any, ...], dict[str, Any]], config: dict[str, Any], accumulator: dict[tuple[Any, ...], dict[str, Any]]) -> None:
    flow_levels = [float(value) for value in config["noise_activity_probabilities"]]
    depths = [float(value) for value in config["depth_scales"]]
    capacities = [float(value) for value in config["capacity_fractions"]]
    shocks = [float(value) for value in config["shock_log_returns"]]
    panic_levels = [bool(value) for value in config["panic_enabled"]]
    policies = [item["name"] for item in config["withdrawal_policies"]]

    def add(family: str, label: str, context: dict[str, Any], first_name: str, second_name: str, first: dict[str, Any], second: dict[str, Any]) -> None:
        for measure in MEASURES:
            key = (family, label, tuple(sorted(context.items())), first_name, second_name, measure)
            state = accumulator.setdefault(key, {
                "contrast_family": family,
                "contrast": label,
                **context,
                "first_level": first_name,
                "second_level": second_name,
                "outcome": measure,
                "n": 0,
                "mean": 0.0,
                "m2": 0.0,
            })
            update_mean_variance(state, float(first[measure]) - float(second[measure]))

    for p, depth, capacity, shock, panic, policy in itertools.product(flow_levels, depths, capacities, shocks, panic_levels, [p for p in policies if p != "static"]):
        first = seed_values[(p, policy, depth, capacity, shock, panic)]
        second = seed_values[(p, "static", depth, capacity, shock, panic)]
        add("withdrawal_vs_static", f"{policy}_minus_static",
            {"noise_activity_probability": p, "depth_scale": depth, "capacity_fraction": capacity, "shock_log_return": shock, "panic_enabled": panic},
            policy, "static", first, second)
    for p in [level for level in flow_levels if level != 0.7]:
        for policy, depth, capacity, shock, panic in itertools.product(policies, depths, capacities, shocks, panic_levels):
            first = seed_values[(p, policy, depth, capacity, shock, panic)]
            second = seed_values[(0.7, policy, depth, capacity, shock, panic)]
            add("flow_vs_baseline", f"p{p:.2f}_minus_p0.70",
                {"lp_policy": policy, "depth_scale": depth, "capacity_fraction": capacity, "shock_log_return": shock, "panic_enabled": panic},
                f"p={p:.2f}", "p=0.70", first, second)


def contrast_rows(accumulator: dict[tuple[Any, ...], dict[str, Any]]) -> list[dict[str, Any]]:
    rows = []
    for key in sorted(accumulator, key=lambda item: tuple(str(value) for value in item)):
        state = accumulator[key]
        n = int(state["n"])
        if n != 300:
            raise ValueError(f"paired contrast has {n} seed clusters; expected 300")
        half = T_CRITICAL_DF_299 * math.sqrt((float(state["m2"]) / (n - 1)) / n)
        rows.append({
            key_name: state[key_name]
            for key_name in ("contrast_family", "contrast", *state.keys())
            if key_name in state and key_name not in ("n", "mean", "m2")
        } | {
            "seed_clusters": n,
            "mean_paired_difference": float(state["mean"]),
            "ci95_low": float(state["mean"]) - half,
            "ci95_high": float(state["mean"]) + half,
        })
    return rows


def update_cell_stats(accumulator: dict[tuple[Any, ...], dict[str, Any]], cell: dict[str, Any], path: dict[str, Any]) -> None:
    key = tuple(cell[name] for name in FACTORS)
    state = accumulator.setdefault(key, {
        "seed_count": 0,
        "eligible": 0,
        "conditional_departures": 0,
        "capacity_utilization_n": 0,
        "sums": defaultdict(float),
    })
    state["seed_count"] += 1
    state["eligible"] += int(path["five_tick_followup_eligible"])
    if path["five_tick_followup_eligible"]:
        state["conditional_departures"] += int(path["conditional_five_tick_departure"])
    for name in (
        "maximum_absolute_log_error",
        "integrated_absolute_excess_error",
        "sustained_return",
        "unconditional_five_tick_departure",
        "any_later_departure",
        "lp_withdrawal_applied",
        "mean_abs_realized_signed_flow_z",
        "cumulative_realized_signed_flow_z",
    ):
        state["sums"][name] += float(path[name])
    if path["mean_arbitrage_capacity_utilization"] != "":
        state["capacity_utilization_n"] += 1
        state["sums"]["mean_arbitrage_capacity_utilization"] += float(path["mean_arbitrage_capacity_utilization"])


def cell_summary_rows(accumulator: dict[tuple[Any, ...], dict[str, Any]]) -> list[dict[str, Any]]:
    rows = []
    for key in sorted(accumulator, key=lambda item: tuple(str(value) for value in item)):
        state = accumulator[key]
        n = int(state["seed_count"])
        if n != 300:
            raise ValueError(f"cell has {n} confirmation seeds; expected 300")
        sums = state["sums"]
        eligible = int(state["eligible"])
        rows.append({
            **{name: key[index] for index, name in enumerate(FACTORS)},
            "seed_count": n,
            "mean_maximum_absolute_log_error": sums["maximum_absolute_log_error"] / n,
            "mean_integrated_absolute_excess_error": sums["integrated_absolute_excess_error"] / n,
            "sustained_return_rate": sums["sustained_return"] / n,
            "five_tick_followup_eligible_paths": eligible,
            "five_tick_followup_coverage": eligible / n,
            "unconditional_five_tick_departure_rate": sums["unconditional_five_tick_departure"] / n,
            "conditional_five_tick_departure_rate": state["conditional_departures"] / eligible if eligible else "",
            "any_later_departure_rate": sums["any_later_departure"] / n,
            "lp_withdrawal_rate": sums["lp_withdrawal_applied"] / n,
            "mean_abs_realized_signed_flow_z": sums["mean_abs_realized_signed_flow_z"] / n,
            "mean_cumulative_realized_signed_flow_z": sums["cumulative_realized_signed_flow_z"] / n,
            "mean_arbitrage_capacity_utilization": sums["mean_arbitrage_capacity_utilization"] / state["capacity_utilization_n"] if state["capacity_utilization_n"] else "",
        })
    return rows


def write_csv(path: Path, rows: list[dict[str, Any]]) -> None:
    # Contrast families carry different matching factors (flow contrasts have
    # lp_policy; withdrawal contrasts have noise_activity_probability). Preserve
    # the union in first-seen order so heterogeneous rows serialize cleanly.
    fields = list(dict.fromkeys(name for row in rows for name in row)) if rows else []
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


@contextmanager
def open_gzip_csv(path: Path, fields: tuple[str, ...]):
    with path.open("wb") as raw_handle:
        compressed = gzip.GzipFile(filename="", mode="wb", fileobj=raw_handle, compresslevel=9, mtime=0)
        handle = io.TextIOWrapper(compressed, encoding="utf-8", newline="")
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        try:
            yield writer
        finally:
            handle.close()


def execute(config_path: Path, model_path: Path, output_root: Path, run_label: str, stages: set[str]) -> Path:
    config_bytes = config_path.read_bytes()
    model_bytes = model_path.read_bytes()
    protocol_bytes = PROTOCOL.read_bytes()
    config = json.loads(config_bytes)
    model = json.loads(model_bytes)
    cells = validate_inputs(config, model)
    source_paths = [Path(__file__), HERE / "abm.py", HERE / "confirm.py", HERE / "run.py", PROTOCOL]
    source_hashes = {path.name: digest(path) for path in source_paths}
    run_hash = sha256_bytes(config_bytes + model_bytes + protocol_bytes + b"".join(path.read_bytes() for path in source_paths))[:12]
    run_dir = output_root / f"flow-withdrawal-{run_label}-{run_hash}"
    run_dir.mkdir(parents=True, exist_ok=False)
    start_time = datetime.now(timezone.utc)
    stage_specs = {
        "development": (int(config["development_seed_start"]), int(config["development_seed_count"])),
        "confirmation": (int(config["confirmation_seed_start"]), int(config["confirmation_seed_count"])),
    }
    run_configs = {tuple(cell[name] for name in FACTORS): cell_config(model, cell) for cell in cells}
    cell_accumulator: dict[tuple[Any, ...], dict[str, Any]] = {}
    contrast_accumulator: dict[tuple[Any, ...], dict[str, Any]] = {}
    event_counts = {"development": 0, "confirmation": 0}
    path_counts = {"development": 0, "confirmation": 0}
    for stage in ("development", "confirmation"):
        if stage not in stages:
            continue
        seed_start, seed_count = stage_specs[stage]
        path_output = run_dir / f"{stage}_path_summaries.csv.gz"
        event_output = run_dir / f"{stage}_event_landmarks.csv.gz"
        with open_gzip_csv(path_output, PATH_FIELDS) as path_writer, open_gzip_csv(event_output, EVENT_FIELDS) as event_writer:
            for seed_index, seed in enumerate(range(seed_start, seed_start + seed_count), start=1):
                noise_schedules = {}
                for probability in config["noise_activity_probabilities"]:
                    probability = float(probability)
                    schedule_config = copy.deepcopy(model)
                    schedule_config["noise_trader"]["activity_probability"] = probability
                    noise_schedules[probability] = make_noise_schedule(schedule_config, seed)
                seed_values: dict[tuple[Any, ...], dict[str, Any]] = {}
                for cell in cells:
                    run_config = run_configs[tuple(cell[name] for name in FACTORS)]
                    scenario = row_scenario(cell)
                    rows, summary = run_condition(
                        run_config,
                        cell["shock_log_return"],
                        seed,
                        scenario,
                        cell["capacity_fraction"],
                        cell["adaptive_lp"],
                        noise_schedules[cell["noise_activity_probability"]],
                        capacity_reference=config["capacity_reference"],
                    )
                    measurement_config = {
                        **run_config,
                        "band_tolerance": config["band_tolerance"],
                        "five_tick_followup": config["five_tick_followup"],
                    }
                    path, tick_rows, recovery_tick, eligible, follow_ticks = analyze_path(
                        rows, summary, measurement_config, cell, seed, stage
                    )
                    path_writer.writerow(path)
                    for event_row in snapshots(path, tick_rows, recovery_tick, eligible, follow_ticks):
                        event_writer.writerow(event_row)
                        event_counts[stage] += 1
                    path_counts[stage] += 1
                    if stage == "confirmation":
                        update_cell_stats(cell_accumulator, cell, path)
                        seed_key = (
                            cell["noise_activity_probability"], cell["lp_policy"],
                            cell["depth_scale"], cell["capacity_fraction"],
                            cell["shock_log_return"], cell["panic_enabled"],
                        )
                        seed_values[seed_key] = path
                if stage == "confirmation":
                    add_seed_contrasts(seed_values, config, contrast_accumulator)
                if seed_index % 25 == 0:
                    print(f"{stage}: completed {seed_index}/{seed_count} seeds", flush=True)
        expected = int(config[f"expected_{stage}_paths"])
        if path_counts[stage] != expected:
            raise ValueError(f"{stage} path count {path_counts[stage]} differs from frozen expectation {expected}")
    if "confirmation" in stages:
        write_csv(run_dir / "confirmation_cell_summaries.csv", cell_summary_rows(cell_accumulator))
        write_csv(run_dir / "confirmation_paired_contrasts.csv", contrast_rows(contrast_accumulator))
    artifact_files = sorted(path for path in run_dir.iterdir() if path.is_file())
    manifest = {
        "protocol_version": config["protocol_version"],
        "model_version": config["model_version"],
        "run_label": run_label,
        "run_id": run_dir.name,
        "stages": sorted(stages),
        "factorial_cells": len(cells),
        "development_paths": int(config["expected_development_paths"]) if "development" in stages else 0,
        "confirmation_paths": int(config["expected_confirmation_paths"]) if "confirmation" in stages else 0,
        "event_landmark_rows": {stage: event_counts[stage] for stage in stages},
        "path_rows_written": {stage: path_counts[stage] for stage in stages},
        "seed_ranges": {stage: {"start": stage_specs[stage][0], "count": stage_specs[stage][1]} for stage in stages},
        "excluded_diagnostic_seeds": config["excluded_diagnostic_seeds"],
        "input_sha256": {config_path.name: digest(config_path), model_path.name: digest(model_path), PROTOCOL.name: digest(PROTOCOL)},
        "source_sha256": source_hashes,
        "runtime": {"python": platform.python_version(), "platform": platform.platform()},
        "git": git_context(),
        "started_at_utc": start_time.isoformat(),
        "finished_at_utc": datetime.now(timezone.utc).isoformat(),
        "outputs": {path.name: {"sha256": digest(path), "bytes": path.stat().st_size} for path in artifact_files},
    }
    (run_dir / "run_manifest.json").write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    return run_dir


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
    parser.add_argument("--model", type=Path, default=DEFAULT_MODEL)
    parser.add_argument("--output-root", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--run-label", required=True)
    parser.add_argument("--stages", nargs="+", choices=("development", "confirmation"), default=("development", "confirmation"))
    args = parser.parse_args()
    run_dir = execute(args.config.resolve(), args.model.resolve(), args.output_root.resolve(), args.run_label, set(args.stages))
    print(f"Wrote frozen flow/withdrawal sensitivity outputs: {run_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
