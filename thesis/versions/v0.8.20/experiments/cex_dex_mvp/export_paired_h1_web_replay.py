#!/usr/bin/env python3
"""Export a fixed-rule paired H1 capacity replay from the frozen factorial."""
from __future__ import annotations

import argparse
import csv
import gzip
import hashlib
import json
import math
import sys
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[2]
EXPERIMENTS = ROOT / "experiments" / "cex_dex_mvp"
DATA = ROOT / "thesis" / "figures" / "data" / "thesis006_factorial"
OUTPUT = ROOT / "thesis" / "figures" / "data" / "web_replay"
ARCHIVED_EXPERIMENTS = ROOT / "thesis" / "versions" / "v0.8.12" / "experiments" / "cex_dex_mvp"
ARCHIVED_ABM = ROOT / "thesis" / "versions" / "v0.8.11" / "experiments" / "abm.py"
ARCHIVED_ANALYZER = ROOT / "thesis" / "versions" / "v0.8.11" / "experiments" / "cex_dex_mvp" / "analyze_thesis006_factorial.py"
FIXTURE = OUTPUT / "paired_h1_capacity.json"
MANIFEST = OUTPUT / "paired_h1_manifest.json"
SEED = 5101
FIXED_FACTORS = {
    "depth_scale": 0.5,
    "capacity_reference": "current_reserves",
    "order_scaling": "fixed_absolute",
    "panic_enabled": True,
    "adaptive_lp": False,
    "shock_log_return": -0.015,
    "band_tolerance": 0.003,
}
CAPACITIES = (("low_capacity", 0.005), ("high_capacity", 0.03))
SELECTION_NOTE = (
    "Fixed-rule illustrative pair: confirmation seed 5101 and the first factorial cell in the frozen protocol order, "
    "with capacity set to the two predeclared comparison levels 0.005 and 0.03. The pair was not selected for its "
    "trajectory outcomes. It shares the seed, generated noise schedule, depth, capacity reference, order scaling, "
    "panic and liquidity rules, shock, and tolerance; only arbitrage capacity differs. It illustrates one event path "
    "pair and is not an estimate or causal result. H1 inference uses the seed-level factorial contrasts."
)


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def encoded(value: Any) -> bytes:
    return (json.dumps(value, ensure_ascii=False, indent=2, sort_keys=True) + "\n").encode("utf-8")


def same_value(actual: Any, expected: Any) -> bool:
    if actual in (None, "") and expected in (None, ""):
        return True
    try:
        return math.isclose(float(actual), float(expected), rel_tol=1e-14, abs_tol=1e-14)
    except (TypeError, ValueError):
        return str(actual) == str(expected)


def verify_sources() -> tuple[dict[str, Any], dict[str, Any], dict[str, Any]]:
    run_manifest = json.loads((DATA / "run_manifest.json").read_text(encoding="utf-8"))
    reproducibility = json.loads((DATA / "reproducibility_check.json").read_text(encoding="utf-8"))
    model_config = EXPERIMENTS / "abm_config.json"
    factorial_config = EXPERIMENTS / "thesis006_factorial_config.json"
    protocol = EXPERIMENTS / "THESIS_006_FACTORIAL_PROTOCOL_0.8.6-r1.md"
    source_paths = {
        "experiments/cex_dex_mvp/analyze_thesis006_factorial.py": ARCHIVED_ANALYZER,
        "experiments/cex_dex_mvp/abm.py": ARCHIVED_ABM,
        "experiments/cex_dex_mvp/confirm.py": ARCHIVED_EXPERIMENTS / "confirm.py",
    }
    input_paths = {
        "experiments/cex_dex_mvp/abm_config.json": model_config,
        "experiments/cex_dex_mvp/thesis006_factorial_config.json": factorial_config,
        "experiments/cex_dex_mvp/THESIS_006_FACTORIAL_PROTOCOL_0.8.6-r1.md": protocol,
    }
    for name, path in source_paths.items():
        expected = run_manifest["sources_sha256"].get(name)
        if sha256(path) != expected:
            raise RuntimeError(f"Source hash mismatch for {name}: expected {expected}, found {sha256(path)}")
    for name, path in input_paths.items():
        expected = run_manifest["inputs_sha256"].get(name)
        if sha256(path) != expected:
            raise RuntimeError(f"Input hash mismatch for {name}: expected {expected}, found {sha256(path)}")
    summary = DATA / "path_summary.csv.gz"
    expected_summary = run_manifest["outputs_sha256"]["path_summary.csv.gz"]
    if sha256(summary) != expected_summary:
        raise RuntimeError("Accepted path-summary checksum does not match its run manifest")
    if reproducibility["bytewise_identical_numeric_exports"] is not True:
        raise RuntimeError("The two frozen factorial exports are not recorded as bytewise identical")
    hashes = reproducibility["sha256_by_run"]
    summary_hashes = {item["path_summary.csv.gz"] for item in hashes.values()}
    if summary_hashes != {expected_summary} or len(hashes) != 2:
        raise RuntimeError("The accepted primary and independent-repeat path summaries do not match")
    return run_manifest, reproducibility, {
        "model": json.loads(model_config.read_text(encoding="utf-8")),
        "config": json.loads(factorial_config.read_text(encoding="utf-8")),
    }


def accepted_rows(seed: int) -> list[dict[str, str]]:
    with gzip.open(DATA / "path_summary.csv.gz", "rt", newline="", encoding="utf-8") as stream:
        return [row for row in csv.DictReader(stream) if row["stage"] == "confirmation" and int(row["seed"]) == seed]


def find_accepted(rows: list[dict[str, str]], capacity: float) -> dict[str, str]:
    matches = []
    for row in rows:
        if not same_value(row.get("capacity_fraction"), capacity):
            continue
        if all(same_value(row.get(key), value) for key, value in FIXED_FACTORS.items()):
            matches.append(row)
    if len(matches) != 1:
        raise RuntimeError(f"Expected one accepted row for capacity {capacity}, found {len(matches)}")
    return matches[0]


def build_path(case_id: str, capacity: float, expected: dict[str, str], model: dict[str, Any], config: dict[str, Any]) -> dict[str, Any]:
    import importlib.util
    import sys as python_sys

    python_sys.path.insert(0, str(EXPERIMENTS))
    abm_spec = importlib.util.spec_from_file_location("abm", ARCHIVED_ABM)
    if abm_spec is None or abm_spec.loader is None:
        raise RuntimeError(f"Could not load frozen ABM source {ARCHIVED_ABM}")
    abm_module = importlib.util.module_from_spec(abm_spec)
    python_sys.modules["abm"] = abm_module
    abm_spec.loader.exec_module(abm_module)
    make_noise_schedule = abm_module.make_noise_schedule
    run_condition = abm_module.run_condition
    confirm_spec = importlib.util.spec_from_file_location("confirm", ARCHIVED_EXPERIMENTS / "confirm.py")
    if confirm_spec is None or confirm_spec.loader is None:
        raise RuntimeError(f"Could not load frozen confirmation source from {ARCHIVED_EXPERIMENTS}")
    confirm_module = importlib.util.module_from_spec(confirm_spec)
    python_sys.modules["confirm"] = confirm_module
    confirm_spec.loader.exec_module(confirm_module)

    analyzer_path = ARCHIVED_ANALYZER
    spec = importlib.util.spec_from_file_location("frozen_thesis006_analyzer", analyzer_path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Could not load frozen analysis source {analyzer_path}")
    analyzer = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(analyzer)
    factor_config = analyzer.factor_config
    path_outcomes = analyzer.path_outcomes

    cell = {**FIXED_FACTORS, "capacity_fraction": capacity}
    run_config = factor_config(model, cell)
    noise_schedule = make_noise_schedule(model, SEED)
    scenario_id = f"h1-capacity-{capacity:.3f}"
    rows, summary = run_condition(
        run_config,
        float(cell["shock_log_return"]),
        SEED,
        scenario_id,
        capacity,
        bool(cell["adaptive_lp"]),
        noise_schedule,
        capacity_reference=str(cell["capacity_reference"]),
    )
    outcome = path_outcomes(rows, summary, float(cell["band_tolerance"]))
    mismatches = [key for key, value in outcome.items() if not same_value(value, expected.get(key))]
    if mismatches:
        raise RuntimeError(f"{case_id} does not match accepted per-path outcomes: {mismatches}")
    if len(rows) != int(model["horizon_ticks"]) + 1:
        raise RuntimeError(f"{case_id} has {len(rows)} states; expected the initial state plus the full horizon")

    recovery_tick = outcome["confirmation_tick"]
    landmarks = [{"event_landmark": "post_shock", "tick": 1}]
    first_departure = None
    if recovery_tick is not None:
        landmarks.append({"event_landmark": "confirmed_sustained_return", "tick": int(recovery_tick)})
        first_departure = next(
            (int(row["tick"]) for row in rows if int(row["tick"]) > int(recovery_tick) and abs(float(row["log_error"])) > float(cell["band_tolerance"]) + 1e-12),
            None,
        )
    if first_departure is not None:
        landmarks.append({"event_landmark": "first_later_departure", "tick": first_departure})

    path_summary = {
        **outcome,
        "integrated_absolute_excess_error": outcome["integrated_excess_tracking_error"],
        "maximum_absolute_log_error": outcome["maximum_absolute_tracking_error"],
        "first_later_departure_tick": first_departure if first_departure is not None else "",
    }
    return {
        "schema_version": "1.0.0",
        "experiment": "thesis006-factorial-0.8.6-r1",
        "model_version": str(model["model_version"]),
        "stage": "confirmation",
        "case_id": case_id,
        "scenario": {**cell, "scenario_id": scenario_id, "seed": SEED},
        "measurement": {
            "horizon_ticks": int(model["horizon_ticks"]),
            "no_arbitrage_band_log": float(cell["band_tolerance"]),
            "recovery_confirm_tick": int(recovery_tick) if recovery_tick is not None else None,
            "unconditional_later_departure": bool(outcome["unconditional_later_departure"]),
            "post_recovery_followup_ticks": int(outcome["post_recovery_followup_ticks"]),
            "lp_withdrawal_tick": "",
        },
        "path_summary": path_summary,
        "event_landmarks": landmarks,
        "records": rows,
        "accepted_outcome_row": expected,
    }


def build_pair() -> tuple[dict[str, Any], dict[str, Any]]:
    run_manifest, reproducibility, configs = verify_sources()
    config = configs["config"]
    if not int(config["confirmation_seed_start"]) <= SEED < int(config["confirmation_seed_start"]) + int(config["confirmation_seed_count"]):
        raise RuntimeError(f"Seed {SEED} is not in the frozen confirmation range")
    source_rows = accepted_rows(SEED)
    cases = [
        build_path(case_id, capacity, find_accepted(source_rows, capacity), configs["model"], config)
        for case_id, capacity in CAPACITIES
    ]
    low, high = cases
    matched = [key for key in FIXED_FACTORS if same_value(low["scenario"][key], high["scenario"][key])]
    if len(matched) != len(FIXED_FACTORS):
        raise RuntimeError("H1 paths differ on factors other than the arbitrage capacity level")
    bundle = {
        "schema_version": "1.0.0",
        "comparison_id": "h1-low-versus-high-capacity",
        "experiment": "thesis006-factorial-0.8.6-r1",
        "model_version": str(configs["model"]["model_version"]),
        "stage": "confirmation",
        "comparison": {
            "seed": SEED,
            "paired_noise_schedule": True,
            "selection_rule": "first confirmation seed after the fixed data-preview seed, first factorial factor tuple, and the two frozen capacity levels",
            "matched_factors": [*FIXED_FACTORS.keys(), "seed", "horizon_ticks", "generated_noise_schedule"],
            "varied_factor": "arbitrage capacity fraction",
            "selection_note": SELECTION_NOTE,
        },
        "cases": cases,
    }
    bundle_bytes = encoded(bundle)
    manifest = {
        "schema_version": "1.0.0",
        "fixture": FIXTURE.name,
        "fixture_sha256": hashlib.sha256(bundle_bytes).hexdigest(),
        "generation_command": "python3 experiments/cex_dex_mvp/export_paired_h1_web_replay.py",
        "source_protocol": "0.8.6-r1",
        "source_model": configs["model"]["model_version"],
        "source_commit": run_manifest["git_commit"],
        "run_id": run_manifest["run_id"],
        "repeat_runs": reproducibility["replicate_run_directories"],
        "source_hashes": run_manifest["sources_sha256"],
        "input_hashes": run_manifest["inputs_sha256"],
        "accepted_export_sha256": run_manifest["outputs_sha256"]["path_summary.csv.gz"],
        "accepted_repeat_match": reproducibility["bytewise_identical_numeric_exports"],
        "selection_rule": bundle["comparison"]["selection_rule"],
        "selected_seed": SEED,
        "matched_factor_values": FIXED_FACTORS,
        "path_outcomes_match_accepted_summary": True,
        "complete_tick_records_per_case": len(cases[0]["records"]),
    }
    return bundle, manifest


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify the paired fixture and manifest without writing")
    args = parser.parse_args()
    bundle, manifest = build_pair()
    bundle_bytes = encoded(bundle)
    manifest_bytes = encoded(manifest)
    if args.check:
        if not FIXTURE.is_file() or FIXTURE.read_bytes() != bundle_bytes:
            raise RuntimeError(f"Paired H1 fixture differs from deterministic regeneration: {FIXTURE}")
        if not MANIFEST.is_file() or MANIFEST.read_bytes() != manifest_bytes:
            raise RuntimeError(f"Paired H1 manifest differs from deterministic regeneration: {MANIFEST}")
        print("Verified two matched 21-state H1 capacity paths against the frozen factorial path summaries.")
        return 0
    OUTPUT.mkdir(parents=True, exist_ok=True)
    FIXTURE.write_bytes(bundle_bytes)
    MANIFEST.write_bytes(manifest_bytes)
    print(f"Wrote {FIXTURE.relative_to(ROOT)} with two complete H1 paths.")
    print(f"Fixture SHA-256: {manifest['fixture_sha256']}")
    print("Both regenerated paths match accepted confirmation outcomes and bytewise-repeated factorial exports.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
