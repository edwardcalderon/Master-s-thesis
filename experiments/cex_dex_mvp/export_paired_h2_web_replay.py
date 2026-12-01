#!/usr/bin/env python3
"""Export a paired, case-level H2 teaching comparison from frozen confirmation data."""
from __future__ import annotations

import argparse
import hashlib
import json
import math
from pathlib import Path
from typing import Any

from export_representative_web_replay import OUTPUT, SEED, build_fixture, source_provenance


FIXTURE = OUTPUT / "paired_h2_withdrawal.json"
MANIFEST = OUTPUT / "paired_h2_manifest.json"
SCENARIOS = (
    ("depth_0_5_static", "p0.35_lpstatic_d0.5_c0.030_s-0.100_panic1"),
    ("depth_0_5_withdrawal", "p0.35_lpwithdraw_0.01_d0.5_c0.030_s-0.100_panic1"),
    ("depth_1_static", "p0.35_lpstatic_d1.0_c0.030_s-0.100_panic1"),
    ("depth_1_withdrawal", "p0.35_lpwithdraw_0.01_d1.0_c0.030_s-0.100_panic1"),
)
SELECTION_NOTES = {
    "depth_0_5": (
    "These two confirmation paths were selected after inspecting frozen path summaries to illustrate one paired H2 case. "
    "They share seed 84100, the generated noise schedule, depth, capacity, CEX shock, panic setting, and horizon; only the "
    "prescribed liquidity-provider policy differs. The selected pair shows no five-tick departure under the static policy "
    "and a departure under the one-time 1% withdrawal policy. This single selected pair is a teaching example, not a "
    "population estimate, causal effect, or inferential sample. The factorial estimates remain the evidence for H2."
    ),
    "depth_1": (
        "This matched confirmation pair uses seed 84100 and depth 1.0. The frozen path summaries show the same maximum "
        "absolute error and no five-tick departure under either policy for this realization. The pair was selected after "
        "inspection to illustrate one case where the withdrawal contrast is absent; it does not estimate or establish the "
        "population-average H2 effect. The factorial estimates remain the evidence for H2."
    ),
}


def encoded(value: Any) -> bytes:
    return (json.dumps(value, ensure_ascii=False, indent=2, sort_keys=True) + "\n").encode("utf-8")


def build_pair() -> tuple[dict[str, Any], dict[str, Any]]:
    primary, repeat = source_provenance()
    cases: list[dict[str, Any]] = []
    case_hashes: dict[str, str] = {}
    case_checks: dict[str, dict[str, Any]] = {}

    for case_id, scenario_id in SCENARIOS:
        depth_label = "depth_0_5" if "d0.5_" in scenario_id else "depth_1"
        fixture, provenance = build_fixture(
            seed=SEED,
            scenario_id=scenario_id,
            fixture_name=f"{case_id}-confirmation-path",
            selection_note=SELECTION_NOTES[depth_label],
            provenance_pair=(primary, repeat),
        )
        fixture["case_id"] = case_id
        cases.append(fixture)
        case_hashes[case_id] = hashlib.sha256(encoded(fixture)).hexdigest()
        case_checks[case_id] = {
            "scenario_id": scenario_id,
            "primary_event_landmarks_match": provenance["verification"]["primary_event_landmarks_match"],
            "repeat_event_landmarks_match": provenance["verification"]["repeat_event_landmarks_match"],
            "primary_path_summary_match": provenance["verification"]["primary_path_summary_match"],
            "repeat_path_summary_match": provenance["verification"]["repeat_path_summary_match"],
            "tick_records": provenance["verification"]["full_tick_records"],
        }

    for depth_label in ("depth_0_5", "depth_1"):
        static = next(case for case in cases if case["case_id"] == f"{depth_label}_static")
        withdrawal = next(case for case in cases if case["case_id"] == f"{depth_label}_withdrawal")
        static_factors = {
            key: value for key, value in static["scenario"].items()
            if key not in {"scenario_id", "lp_policy", "lp_trigger", "adaptive_lp"}
        }
        withdrawal_factors = {
            key: value for key, value in withdrawal["scenario"].items()
            if key not in {"scenario_id", "lp_policy", "lp_trigger", "adaptive_lp"}
        }
        if static_factors != withdrawal_factors:
            raise RuntimeError(f"The {depth_label} H2 paths must share every configured factor except the prescribed LP policy and trigger.")
        if static["scenario"]["seed"] != withdrawal["scenario"]["seed"] or SEED != 84100:
            raise RuntimeError("The paired teaching cases must use confirmation seed 84100.")

    depth_one_static = next(case for case in cases if case["case_id"] == "depth_1_static")
    depth_one_withdrawal = next(case for case in cases if case["case_id"] == "depth_1_withdrawal")
    static_maximum = float(depth_one_static["path_summary"]["maximum_absolute_log_error"])
    withdrawal_maximum = float(depth_one_withdrawal["path_summary"]["maximum_absolute_log_error"])
    if not math.isclose(static_maximum, withdrawal_maximum, rel_tol=1e-12, abs_tol=1e-12):
        raise RuntimeError("The selected depth-1 teaching pair must have matching maximum absolute error.")
    if depth_one_static["measurement"]["unconditional_five_tick_departure"] or depth_one_withdrawal["measurement"]["unconditional_five_tick_departure"]:
        raise RuntimeError("The selected depth-1 teaching pair must have no five-tick departure under either policy.")
    for case in cases:
        if len(case["records"]) != 21:
            raise RuntimeError(f"{case['case_id']} does not contain the initial state and all 20 ticks.")
        if not case["measurement"]["five_tick_followup_eligible"]:
            raise RuntimeError(f"{case['case_id']} lacks the prespecified five-tick follow-up.")

    bundle = {
        "schema_version": "1.0.0",
        "comparison_id": "h2-static-versus-one-time-withdrawal",
        "experiment": "flow-withdrawal-sensitivity-0.8.9-r3",
        "model_version": "0.4.0",
        "stage": "confirmation",
        "comparison": {
            "seed": SEED,
            "paired_noise_schedule": True,
            "matched_factors": [
                "noise_activity_probability", "depth_scale", "capacity_fraction",
                "shock_log_return", "panic_enabled", "seed", "horizon_ticks",
            ],
            "varied_factor": "prescribed liquidity-provider policy",
            "selection_notes": SELECTION_NOTES,
            "depths": [0.5, 1.0],
        },
        "cases": cases,
    }
    bundle_bytes = encoded(bundle)
    manifest = {
        "schema_version": "1.0.0",
        "fixture": FIXTURE.name,
        "fixture_sha256": hashlib.sha256(bundle_bytes).hexdigest(),
        "generation_command": "python3 experiments/cex_dex_mvp/export_paired_h2_web_replay.py",
        "source_protocol": "0.8.9-r3",
        "source_model": "0.4.0",
        "source_commit": primary["git"]["git_head"],
        "primary_run_id": primary["run_id"],
        "repeat_run_id": repeat["run_id"],
        "source_hashes": primary["source_sha256"],
        "input_hashes": primary["input_sha256"],
        "accepted_export_hashes": {
            "primary_event_landmarks": primary["outputs"]["confirmation_event_landmarks.csv.gz"]["sha256"],
            "primary_path_summaries": primary["outputs"]["confirmation_path_summaries.csv.gz"]["sha256"],
            "repeat_event_landmarks": repeat["outputs"]["confirmation_event_landmarks.csv.gz"]["sha256"],
            "repeat_path_summaries": repeat["outputs"]["confirmation_path_summaries.csv.gz"]["sha256"],
        },
        "case_fixture_sha256": case_hashes,
        "case_verification": case_checks,
        "checks": {
            "same_seed_and_matched_factors_within_each_depth": True,
            "depth_1_selected_pair_has_equal_maximum_error_and_no_five_tick_departure": True,
            "primary_and_repeat_events_and_summaries_match_for_all_four_cases": True,
            "complete_tick_paths_for_all_four_cases": True,
        },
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
            raise RuntimeError(f"Paired fixture differs from deterministic regeneration: {FIXTURE}")
        if not MANIFEST.is_file() or MANIFEST.read_bytes() != manifest_bytes:
            raise RuntimeError(f"Paired manifest differs from deterministic regeneration: {MANIFEST}")
        print("Verified four 21-state paired H2 paths at depths 0.5 and 1.0; all match primary and independent-repeat confirmation exports.")
        return 0

    OUTPUT.mkdir(parents=True, exist_ok=True)
    FIXTURE.write_bytes(bundle_bytes)
    MANIFEST.write_bytes(manifest_bytes)
    print(f"Wrote {FIXTURE.relative_to(FIXTURE.parents[3])} with four complete paired H2 paths.")
    print(f"Fixture SHA-256: {manifest['fixture_sha256']}")
    print("Primary and independent-repeat event landmarks and path summaries match for all four cases.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
