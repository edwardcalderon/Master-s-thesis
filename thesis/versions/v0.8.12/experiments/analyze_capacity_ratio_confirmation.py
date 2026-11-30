#!/usr/bin/env python3
"""Run the frozen independent-seed H2 pressure-ratio mechanism replication."""
from __future__ import annotations

import argparse
import copy
import csv
import hashlib
import json
import math
import platform
import shutil
import statistics
import sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

from abm import make_noise_schedule, run_condition, validate
from analyze_capacity_ratio_check import compute_metrics
from engineering import variant_config

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
MODEL_PATH = HERE / "abm_config.json"
ENGINEERING_PATH = HERE / "engineering_config.json"
CONFIRM_PATH = HERE / "confirm_config.json"
SPEC_PATH = HERE / "capacity_ratio_confirmation_config.json"
PROTOCOL_PATH = HERE / "H2_CAPACITY_RATIO_CONFIRMATION_PROTOCOL_0.8.6.md"
DEFAULT_OUTPUT = HERE / "output/capacity-ratio-confirmation"
DEFAULT_EXPORT = ROOT / "thesis/figures/data"
SCRIPT_PATHS = (
    Path(__file__),
    HERE / "abm.py",
    HERE / "engineering.py",
    HERE / "confirm.py",
    HERE / "analyze_capacity_ratio_check.py",
)
INPUT_PATHS = (
    MODEL_PATH,
    ENGINEERING_PATH,
    CONFIRM_PATH,
    SPEC_PATH,
    PROTOCOL_PATH,
)


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def wilson_interval(successes: int, count: int, z: float) -> tuple[float, float]:
    if count <= 0:
        return 0.0, 1.0
    p = successes / count
    denominator = 1.0 + z * z / count
    center = (p + z * z / (2.0 * count)) / denominator
    half = z * math.sqrt(
        p * (1.0 - p) / count + z * z / (4.0 * count * count)
    ) / denominator
    return max(0.0, center - half), min(1.0, center + half)


def load_inputs() -> tuple[dict, dict, dict, dict]:
    model = json.loads(MODEL_PATH.read_text(encoding="utf-8"))
    engineering = json.loads(ENGINEERING_PATH.read_text(encoding="utf-8"))
    confirm = json.loads(CONFIRM_PATH.read_text(encoding="utf-8"))
    spec = json.loads(SPEC_PATH.read_text(encoding="utf-8"))
    start = int(spec["seed_start"])
    end = start + int(spec["seed_count"])
    frozen_ranges = [
        (int(engineering["seed_start"]), int(engineering["seed_start"]) + int(engineering["seed_count"])),
        (int(confirm["exploration"]["seed_start"]), int(confirm["exploration"]["seed_start"]) + int(confirm["exploration"]["seed_count"])),
        (int(confirm["confirmation"]["seed_start"]), int(confirm["confirmation"]["seed_start"]) + int(confirm["confirmation"]["seed_count"])),
    ]
    if any(start < old_end and old_start < end for old_start, old_end in frozen_ranges):
        raise ValueError("confirmation seeds overlap an existing frozen seed range")
    if int(spec["seed_count"]) != 300:
        raise ValueError("protocol 0.8.6-r1 fixes 300 seeds per shock cell")
    if list(spec["shock_log_returns"]) != [-0.05, -0.1, -0.2]:
        raise ValueError("shock levels differ from frozen protocol 0.8.6-r1")
    if spec["capacity_reference"] != "initial_reserves" or spec["order_variant"] != "fixed_orders":
        raise ValueError("capacity or order configuration differs from frozen protocol")
    if not (0.0 < float(spec["familywise_confidence"]) < 1.0):
        raise ValueError("familywise confidence must be between zero and one")
    return model, engineering, confirm, spec


def summarize(records: list[dict], spec: dict) -> tuple[list[dict], bool]:
    groups: dict[tuple[str, float], list[dict]] = defaultdict(list)
    for record in records:
        groups[(record["arm"], float(record["shock_log_return"]))].append(record)

    shock_count = len(spec["shock_log_returns"])
    alpha = 1.0 - float(spec["familywise_confidence"])
    z = statistics.NormalDist().inv_cdf(1.0 - alpha / (2.0 * shock_count))
    threshold = float(spec["conditional_departure_upper_bound"])
    min_coverage = float(spec["minimum_recovery_coverage"])
    summaries = []
    no_panic_decisions = []

    for (arm, shock), group in sorted(groups.items()):
        eligible = [
            row for row in group
            if row["recovered"] and row["post_recovery_observed_ticks"] > 0
        ]
        departures = [row for row in eligible if row["any_post_recovery_departure"]]
        episode_count = sum(row["post_recovery_departure_episode_count"] for row in eligible)
        recovery_coverage = len(eligible) / len(group)
        conditional_rate = len(departures) / len(eligible) if eligible else ""
        low, high = wilson_interval(len(departures), len(eligible), z)
        decision = (
            recovery_coverage >= min_coverage
            and bool(eligible)
            and high <= threshold
        )
        if arm == "panic_disabled":
            no_panic_decisions.append(decision)
        summaries.append({
            "arm": arm,
            "shock_log_return": shock,
            "runs": len(group),
            "recovered_with_followup": len(eligible),
            "recovery_coverage": recovery_coverage,
            "departure_paths": len(departures),
            "departure_rate_all_runs": len(departures) / len(group),
            "departure_rate_given_recovery": conditional_rate,
            "simultaneous_wilson_lower": low,
            "simultaneous_wilson_upper": high,
            "total_departure_episodes": episode_count,
            "mean_episodes_per_recovered_path": episode_count / len(eligible) if eligible else "",
            "recovered_paths_with_multiple_episodes": sum(
                row["post_recovery_departure_episode_count"] > 1 for row in eligible
            ),
            "panic_associated_departure_episodes": sum(
                row["post_recovery_panic_episode_count"] for row in eligible
            ),
            "panic_orders_total": sum(row["panic_orders"] for row in group),
            "capital_limited_orders_total": sum(row["capital_limited_orders"] for row in group),
            "cell_supports_narrow_prediction": decision if arm == "panic_disabled" else "",
        })
    return summaries, len(no_panic_decisions) == shock_count and all(no_panic_decisions)


def write_csv(path: Path, rows: list[dict]) -> None:
    if not rows:
        raise ValueError(f"cannot write an empty CSV: {path}")
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def execute(output_root: Path, export_dir: Path) -> dict:
    model, engineering, confirm, spec = load_inputs()
    condition = spec["condition"]
    condition_spec = confirm["conditions"][condition]
    if not condition_spec["adaptive_lp"] or float(condition_spec["capacity"]) != float(spec["capacity_fraction"]):
        raise ValueError("E3 withdrawal/capacity settings differ from the frozen protocol")

    input_hashes = {str(path.relative_to(ROOT)): sha256(path) for path in INPUT_PATHS}
    source_hashes = {str(path.relative_to(ROOT)): sha256(path) for path in SCRIPT_PATHS}
    digest_material = json.dumps(
        {"inputs": input_hashes, "sources": source_hashes},
        sort_keys=True,
        separators=(",", ":"),
    ).encode("utf-8")
    run_id = "cex-dex-h2-pressure-confirmation-" + hashlib.sha256(digest_material).hexdigest()[:12]
    run_dir = output_root.resolve() / run_id
    run_dir.mkdir(parents=True, exist_ok=False)

    active = variant_config(model, float(spec["depth_scale"]), spec["order_variant"])
    disabled = copy.deepcopy(active)
    disabled["trend_panic_trader"]["panic_max_orders_per_run"] = 0
    validate(disabled)

    records: list[dict] = []
    seed_ids = range(int(spec["seed_start"]), int(spec["seed_start"]) + int(spec["seed_count"]))
    for shock in spec["shock_log_returns"]:
        for seed in seed_ids:
            schedule = make_noise_schedule(active, int(seed))
            for arm, config in (("panic_active", active), ("panic_disabled", disabled)):
                rows, result = run_condition(
                    config,
                    float(shock),
                    int(seed),
                    condition,
                    float(condition_spec["capacity"]),
                    bool(condition_spec["adaptive_lp"]),
                    schedule,
                    capacity_reference=spec["capacity_reference"],
                )
                metrics = compute_metrics(
                    rows,
                    result,
                    float(config["no_arbitrage_band_log"]),
                    float(engineering["band_tolerance"]),
                )
                records.append({
                    "arm": arm,
                    "shock_log_return": float(shock),
                    "seed": int(seed),
                    "depth_scale": float(spec["depth_scale"]),
                    "capacity_fraction": float(spec["capacity_fraction"]),
                    "capacity_reference": spec["capacity_reference"],
                    "order_variant": spec["order_variant"],
                    "condition": condition,
                    **metrics,
                })

    expected_runs = len(spec["shock_log_returns"]) * int(spec["seed_count"]) * len(spec["arms"])
    if len(records) != expected_runs or expected_runs != 1800:
        raise AssertionError(f"expected 1800 paths, found {len(records)}")
    no_panic_rows = [row for row in records if row["arm"] == "panic_disabled"]
    if any(row["panic_orders"] != 0 or row["post_recovery_panic_episode_count"] != 0 for row in no_panic_rows):
        raise AssertionError("panic-disabled arm recorded a panic order or panic-associated episode")
    if any(row["any_post_recovery_departure"] != int(row["post_recovery_departure_episode_count"] > 0) for row in records):
        raise AssertionError("path-level departure indicator does not match episode count")

    summary_rows, supported = summarize(records, spec)
    paths_path = run_dir / "capacity_ratio_confirmation_paths.csv"
    summary_path = run_dir / "capacity_ratio_confirmation_summary.csv"
    write_csv(paths_path, records)
    write_csv(summary_path, summary_rows)
    shutil.copy2(PROTOCOL_PATH, run_dir / "protocol.md")
    shutil.copy2(SPEC_PATH, run_dir / "config.json")

    manifest = {
        "run_id": run_id,
        "analysis": "h2-pressure-ratio-independent-seed-replication-0.8.6-r1",
        "protocol_status": "frozen before execution; hypothesis derived post hoc from earlier runs",
        "created_on": datetime.now(timezone.utc).date().isoformat(),
        "python_version": sys.version.split()[0],
        "platform": platform.platform(),
        "seed_range": [int(spec["seed_start"]), int(spec["seed_start"]) + int(spec["seed_count"]) - 1],
        "seed_count_per_shock": int(spec["seed_count"]),
        "shocks": spec["shock_log_returns"],
        "depth_scale": float(spec["depth_scale"]),
        "capacity_fraction": float(spec["capacity_fraction"]),
        "capacity_reference": spec["capacity_reference"],
        "order_variant": spec["order_variant"],
        "condition": condition,
        "arms": {"panic_active": 900, "panic_disabled": 900},
        "run_count": len(records),
        "independent_seed_streams": True,
        "shared_noise_schedule_within_seed_across_arms": True,
        "primary_decision": "narrow prediction supported" if supported else "narrow prediction not confirmed",
        "decision_rule": {
            "minimum_recovery_coverage": spec["minimum_recovery_coverage"],
            "maximum_conditional_departure_rate_upper_bound": spec["conditional_departure_upper_bound"],
            "familywise_confidence": spec["familywise_confidence"],
            "multiplicity": spec["multiplicity"],
        },
        "inputs": input_hashes,
        "sources": source_hashes,
        "outputs": {
            paths_path.name: {"rows": len(records), "sha256": sha256(paths_path)},
            summary_path.name: {"rows": len(summary_rows), "sha256": sha256(summary_path)},
        },
        "limitations": [
            "Narrow independent-seed replication at one depth, fixed order scale, fixed initial-reserve cap, one withdrawal rule, and three shocks.",
            "The pressure hypothesis was derived after inspecting earlier data; this protocol prospectively freezes only this new-seed replication.",
            "Synthetic zero-fee model; not a market-data study, universal threshold validation, or full factorial.",
        ],
    }
    manifest_path = run_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    export_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(paths_path, export_dir / paths_path.name)
    shutil.copy2(summary_path, export_dir / summary_path.name)
    shutil.copy2(manifest_path, export_dir / "capacity_ratio_confirmation_manifest.json")
    print(f"run: {run_id}")
    print(f"decision: {manifest['primary_decision']}")
    for row in summary_rows:
        print(json.dumps(row, sort_keys=True))
    print(f"paths: {paths_path}")
    print(f"summary: {summary_path}")
    print(f"manifest: {manifest_path}")
    return manifest


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--export-dir", type=Path, default=DEFAULT_EXPORT)
    args = parser.parse_args()
    execute(args.output, args.export_dir)


if __name__ == "__main__":
    main()
