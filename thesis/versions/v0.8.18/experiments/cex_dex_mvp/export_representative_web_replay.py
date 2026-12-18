#!/usr/bin/env python3
"""Regenerate and verify a single confirmed path for the thesis website."""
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
DATA = ROOT / "thesis" / "figures" / "data" / "flow_withdrawal_sensitivity"
OUTPUT = ROOT / "thesis" / "figures" / "data" / "web_replay"
FIXTURE = OUTPUT / "representative_confirmation_path.json"
MANIFEST = OUTPUT / "manifest.json"
SEED = 84100
SCENARIO = "p0.35_lpwithdraw_0.01_d0.5_c0.005_s-0.015_panic1"
_ACCEPTED_ROWS_BY_SEED: dict[tuple[Path, str], list[dict[str, str]]] = {}
SOURCE_FILES = {
    "FLOW_WITHDRAWAL_SENSITIVITY_PROTOCOL_0.8.9-r3.md": EXPERIMENTS / "FLOW_WITHDRAWAL_SENSITIVITY_PROTOCOL_0.8.9-r3.md",
    "abm.py": EXPERIMENTS / "abm.py",
    "confirm.py": EXPERIMENTS / "confirm.py",
    "run.py": EXPERIMENTS / "run.py",
    "run_flow_withdrawal_sensitivity.py": EXPERIMENTS / "run_flow_withdrawal_sensitivity.py",
}
INPUT_FILES = {
    "FLOW_WITHDRAWAL_SENSITIVITY_PROTOCOL_0.8.9-r3.md": SOURCE_FILES["FLOW_WITHDRAWAL_SENSITIVITY_PROTOCOL_0.8.9-r3.md"],
    "abm_config.json": EXPERIMENTS / "abm_config.json",
    "flow_withdrawal_sensitivity_config_0.8.9-r3.json": EXPERIMENTS / "flow_withdrawal_sensitivity_config_0.8.9-r3.json",
}


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_csv_gzip(path: Path, seed: int, scenario: str) -> list[dict[str, str]]:
    cache_key = (path.resolve(), str(seed))
    if cache_key not in _ACCEPTED_ROWS_BY_SEED:
        with gzip.open(path, "rt", newline="", encoding="utf-8") as stream:
            _ACCEPTED_ROWS_BY_SEED[cache_key] = [row for row in csv.DictReader(stream) if row["seed"] == str(seed)]
    return [row for row in _ACCEPTED_ROWS_BY_SEED[cache_key] if row["scenario"] == scenario]


def same_value(actual: Any, expected: Any) -> bool:
    if actual in (None, "") and expected in (None, ""):
        return True
    try:
        return math.isclose(float(actual), float(expected), rel_tol=1e-14, abs_tol=1e-14)
    except (TypeError, ValueError):
        return str(actual) == str(expected)


def assert_rows_match(actual: list[dict[str, Any]], expected: list[dict[str, str]], label: str) -> None:
    if len(actual) != len(expected):
        raise RuntimeError(f"{label}: expected {len(expected)} rows, regenerated {len(actual)}")
    failures = []
    for index, (generated, accepted) in enumerate(zip(actual, expected)):
        for field, value in accepted.items():
            if not same_value(generated.get(field), value):
                failures.append(f"row {index} field {field}: generated {generated.get(field)!r}, accepted {value!r}")
                if len(failures) >= 8:
                    break
        if len(failures) >= 8:
            break
    if failures:
        raise RuntimeError(f"{label} mismatch:\n  " + "\n  ".join(failures))


def source_provenance() -> tuple[dict[str, Any], dict[str, Any]]:
    manifests = {
        name: json.loads((DATA / name).read_text(encoding="utf-8"))
        for name in ("primary_run_manifest.json", "repeat_run_manifest.json")
    }
    primary, repeat = manifests.values()
    if primary["source_sha256"] != repeat["source_sha256"]:
        raise RuntimeError("Primary and repeat runs use different source hashes")
    if primary["input_sha256"] != repeat["input_sha256"]:
        raise RuntimeError("Primary and repeat runs use different frozen inputs")
    for name, path in SOURCE_FILES.items():
        actual = sha256(path)
        expected = primary["source_sha256"].get(name)
        if actual != expected:
            raise RuntimeError(f"Source hash mismatch for {name}: expected {expected}, found {actual}")
    for name, path in INPUT_FILES.items():
        actual = sha256(path)
        expected = primary["input_sha256"].get(name)
        if actual != expected:
            raise RuntimeError(f"Frozen input hash mismatch for {name}: expected {expected}, found {actual}")
    accepted_files = {
        "primary_run_manifest.json": {
            "confirmation_event_landmarks.csv.gz": "confirmation_event_landmarks.csv.gz",
            "confirmation_path_summaries.csv.gz": "confirmation_path_summaries.csv.gz",
        },
        "repeat_run_manifest.json": {
            "confirmation_event_landmarks.csv.gz": "repeat_confirmation_event_landmarks.csv.gz",
            "confirmation_path_summaries.csv.gz": "repeat_confirmation_path_summaries.csv.gz",
        },
    }
    for manifest_name, file_map in accepted_files.items():
        for manifest_file, data_file in file_map.items():
            expected = manifests[manifest_name]["outputs"].get(manifest_file, {}).get("sha256")
            actual = sha256(DATA / data_file)
            if actual != expected:
                raise RuntimeError(f"Accepted export hash mismatch for {data_file}: expected {expected}, found {actual}")
    return manifests["primary_run_manifest.json"], manifests["repeat_run_manifest.json"]


def build_fixture(
    seed: int = SEED,
    scenario_id: str = SCENARIO,
    fixture_name: str = FIXTURE.name,
    selection_note: str | None = None,
    provenance_pair: tuple[dict[str, Any], dict[str, Any]] | None = None,
) -> tuple[dict[str, Any], dict[str, Any]]:
    sys.path.insert(0, str(EXPERIMENTS))
    from abm import make_noise_schedule, run_condition
    from run_flow_withdrawal_sensitivity import analyze_path, cell_config, row_scenario, snapshots, validate_inputs

    primary, repeat = provenance_pair or source_provenance()
    config_path = EXPERIMENTS / "flow_withdrawal_sensitivity_config_0.8.9-r3.json"
    model_path = EXPERIMENTS / "abm_config.json"
    config = json.loads(config_path.read_text(encoding="utf-8"))
    model = json.loads(model_path.read_text(encoding="utf-8"))
    cells = validate_inputs(config, model)
    if not int(config["confirmation_seed_start"]) <= seed < int(config["confirmation_seed_start"]) + int(config["confirmation_seed_count"]):
        raise RuntimeError(f"Selected seed {seed} is outside the frozen confirmation range")
    cell = next((item for item in cells if row_scenario(item) == scenario_id), None)
    if cell is None:
        raise RuntimeError(f"Scenario is not part of the frozen design: {scenario_id}")

    run_config = cell_config(model, cell)
    schedule_config = {**model, "noise_trader": {**model["noise_trader"], "activity_probability": cell["noise_activity_probability"]}}
    rows, summary = run_condition(
        run_config,
        cell["shock_log_return"],
        seed,
        scenario_id,
        cell["capacity_fraction"],
        cell["adaptive_lp"],
        make_noise_schedule(schedule_config, seed),
        capacity_reference=config["capacity_reference"],
    )
    measurement_config = {
        **run_config,
        "band_tolerance": config["band_tolerance"],
        "five_tick_followup": config["five_tick_followup"],
    }
    path, tick_rows, recovery_tick, followup_eligible, follow_ticks = analyze_path(
        rows, summary, measurement_config, cell, seed, "confirmation"
    )
    if [int(row["tick"]) for row in rows] != list(range(int(config["horizon_ticks"]) + 1)):
        raise RuntimeError("Regenerated path does not contain the complete initial state and tick horizon")
    event_rows = snapshots(path, tick_rows, recovery_tick, followup_eligible, follow_ticks)

    outputs = {
        "primary": ("confirmation_event_landmarks.csv.gz", "confirmation_path_summaries.csv.gz"),
        "repeat": ("repeat_confirmation_event_landmarks.csv.gz", "repeat_confirmation_path_summaries.csv.gz"),
    }
    for label, (event_file, path_file) in outputs.items():
        accepted_events = read_csv_gzip(DATA / event_file, seed, scenario_id)
        accepted_path = read_csv_gzip(DATA / path_file, seed, scenario_id)
        if len(accepted_path) != 1:
            raise RuntimeError(f"{label} export contains {len(accepted_path)} summaries for the selected path")
        assert_rows_match(event_rows, accepted_events, f"{label} event landmarks")
        assert_rows_match([path], accepted_path, f"{label} path summary")

    fixture = {
        "schema_version": "1.0.0",
        "experiment": "flow-withdrawal-sensitivity-0.8.9-r3",
        "model_version": model["model_version"],
        "stage": "confirmation",
        "scenario": {**cell, "scenario_id": scenario_id, "seed": seed},
        "measurement": {
            "horizon_ticks": int(config["horizon_ticks"]),
            "no_arbitrage_band_log": float(model["no_arbitrage_band_log"]),
            "recovery_confirm_tick": path["recovery_confirm_tick"],
            "five_tick_followup_eligible": bool(path["five_tick_followup_eligible"]),
            "unconditional_five_tick_departure": bool(path["unconditional_five_tick_departure"]),
            "lp_withdrawal_tick": path["lp_withdrawal_tick"],
        },
        "path_summary": path,
        "event_landmarks": event_rows,
        "records": rows,
    }
    provenance = {
        "schema_version": "1.0.0",
        "fixture": fixture_name,
        "generation_command": "python3 experiments/cex_dex_mvp/export_representative_web_replay.py",
        "selection_note": selection_note or "Selected after inspecting the frozen confirmation exports for event coverage. It contains a withdrawal, sustained return, later departure, and realized noise, trend, panic, and arbitrage orders. This single selected path is illustrative and is not a representative estimate or an inferential sample.",
        "source_protocol": "0.8.9-r3",
        "source_model": model["model_version"],
        "primary_run_id": primary["run_id"],
        "repeat_run_id": repeat["run_id"],
        "source_commit": primary["git"]["git_head"],
        "source_hashes": primary["source_sha256"],
        "input_hashes": primary["input_sha256"],
        "accepted_export_hashes": {
            "primary_event_landmarks": primary["outputs"]["confirmation_event_landmarks.csv.gz"]["sha256"],
            "primary_path_summaries": primary["outputs"]["confirmation_path_summaries.csv.gz"]["sha256"],
            "repeat_event_landmarks": repeat["outputs"]["confirmation_event_landmarks.csv.gz"]["sha256"],
            "repeat_path_summaries": repeat["outputs"]["confirmation_path_summaries.csv.gz"]["sha256"],
        },
        "verification": {
            "full_tick_records": len(rows),
            "primary_event_landmarks_match": True,
            "repeat_event_landmarks_match": True,
            "primary_path_summary_match": True,
            "repeat_path_summary_match": True,
        },
    }
    return fixture, provenance


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify existing fixture and manifest without writing")
    args = parser.parse_args()
    fixture, provenance = build_fixture()
    fixture_bytes = (json.dumps(fixture, ensure_ascii=False, indent=2, sort_keys=True) + "\n").encode("utf-8")
    provenance["fixture_sha256"] = hashlib.sha256(fixture_bytes).hexdigest()
    manifest_bytes = (json.dumps(provenance, ensure_ascii=False, indent=2, sort_keys=True) + "\n").encode("utf-8")
    if args.check:
        if not FIXTURE.is_file() or FIXTURE.read_bytes() != fixture_bytes:
            raise RuntimeError(f"Fixture differs from deterministic regeneration: {FIXTURE}")
        if not MANIFEST.is_file() or MANIFEST.read_bytes() != manifest_bytes:
            raise RuntimeError(f"Manifest differs from deterministic regeneration: {MANIFEST}")
        print(f"Verified {len(fixture['records'])} deterministic records; primary and repeat landmarks and summaries match.")
        return 0
    OUTPUT.mkdir(parents=True, exist_ok=True)
    FIXTURE.write_bytes(fixture_bytes)
    MANIFEST.write_bytes(manifest_bytes)
    print(f"Wrote {FIXTURE.relative_to(ROOT)} ({len(fixture['records'])} records; SHA-256 {provenance['fixture_sha256']}).")
    print("Primary and repeat confirmation landmarks and path summaries match.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
