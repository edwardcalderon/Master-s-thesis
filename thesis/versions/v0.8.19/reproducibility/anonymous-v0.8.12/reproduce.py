#!/usr/bin/env python3
"""Re-run the accepted synthetic evaluation from this self-contained source bundle."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path


PACKAGE = Path(__file__).resolve().parent
EXPERIMENTS = PACKAGE / "experiments" / "cex_dex_mvp"
REFERENCE_PATH = PACKAGE / "reference-manifest.json"
SOURCE_MANIFEST_PATH = PACKAGE / "source-manifest.json"


def digest(path: Path) -> str:
    hasher = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            hasher.update(block)
    return hasher.hexdigest()


def verify_package_sources() -> None:
    manifest = json.loads(SOURCE_MANIFEST_PATH.read_text(encoding="utf-8"))
    failures = []
    for relative, expected in manifest["files_sha256"].items():
        path = PACKAGE / relative
        actual = digest(path) if path.is_file() else None
        if actual != expected:
            failures.append(f"{relative}: expected {expected}, found {actual or 'missing'}")
    if failures:
        raise RuntimeError("Pinned source bundle check failed:\n  " + "\n  ".join(failures))


def run_step(name: str, command: list[str], *, environment: dict[str, str] | None = None) -> None:
    print(f"\n[{name}]", flush=True)
    subprocess.run(command, cwd=PACKAGE, env=environment, check=True)


def one_file(root: Path, name: str) -> Path:
    matches = sorted(root.rglob(name))
    if len(matches) != 1:
        raise RuntimeError(f"Expected one {name} below {root}, found {len(matches)}")
    return matches[0]


def compare_artifacts(
    label: str,
    output_root: Path,
    expected: dict[str, str],
    checks: list[dict[str, str]],
) -> None:
    for name, expected_hash in expected.items():
        path = one_file(output_root, Path(name).name)
        actual_hash = digest(path)
        matched = actual_hash == expected_hash
        checks.append({
            "experiment": label,
            "artifact": Path(name).name,
            "sha256": actual_hash,
            "reference_sha256": expected_hash,
            "status": "match" if matched else "mismatch",
        })
        print(f"  {'MATCH' if matched else 'MISMATCH'} {Path(name).name} {actual_hash}", flush=True)


def reproduce(output_root: Path) -> int:
    if sys.version_info < (3, 10):
        raise RuntimeError("Python 3.10 or newer is required.")
    rscript = shutil.which("Rscript")
    if not rscript:
        raise RuntimeError("Rscript is required for the two prespecified prediction analyses.")
    verify_package_sources()
    reference = json.loads(REFERENCE_PATH.read_text(encoding="utf-8"))
    expected = reference["accepted_artifacts"]

    output_root = output_root.resolve()
    if output_root.exists() and any(output_root.iterdir()):
        raise RuntimeError(f"Output directory must be empty: {output_root}")
    output_root.mkdir(parents=True, exist_ok=True)
    py = sys.executable
    env = os.environ.copy()
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    experiment_output = output_root / "runs"
    experiment_output.mkdir()
    checks: list[dict[str, str]] = []

    confirm_root = experiment_output / "confirm"
    run_step("Core confirmation (13,500 paths)", [
        py, str(EXPERIMENTS / "confirm.py"), "--output", str(confirm_root),
    ], environment=env)
    confirm_metrics = one_file(confirm_root, "run_metrics.csv")
    confirm_run = confirm_metrics.parent
    compare_artifacts("core confirmation", confirm_root, expected["confirm"], checks)

    confirm_export = output_root / "thesis-data"
    run_step("Export thesis figures and tables", [
        py, str(EXPERIMENTS / "export_thesis_data.py"),
        "--run-dir", str(confirm_run), "--output", str(confirm_export),
    ], environment=env)
    compare_artifacts("confirmation exports", confirm_export, expected["confirm_export"], checks)

    engineering_root = experiment_output / "engineering"
    run_step("Engineering sensitivity (40,500 paths)", [
        py, str(EXPERIMENTS / "engineering.py"), "--output", str(engineering_root),
    ], environment=env)
    engineering_metrics = one_file(engineering_root, "run_metrics.csv")
    compare_artifacts("engineering sensitivity", engineering_root, expected["engineering"], checks)

    findings_root = output_root / "revision-findings"
    findings_root.mkdir()
    run_step("Reanalyse paired confirmation and engineering runs", [
        py, str(EXPERIMENTS / "analyze_revision_findings.py"),
        "--confirm-csv", str(confirm_metrics),
        "--engineering-csv", str(engineering_metrics),
        "--model-json", str(confirm_run / "model_config.json"),
        "--engineering-config-json", str(engineering_metrics.parent / "abm_config.json"),
        "--output-dir", str(findings_root),
    ], environment=env)
    compare_artifacts("revision findings", findings_root, expected["revision_findings"], checks)

    capacity_root = experiment_output / "capacity-ratio-confirmation"
    capacity_export = output_root / "capacity-ratio-export"
    run_step("Independent capacity-ratio check (1,800 paths)", [
        py, str(EXPERIMENTS / "analyze_capacity_ratio_confirmation.py"),
        "--output", str(capacity_root), "--export-dir", str(capacity_export),
    ], environment=env)
    compare_artifacts("capacity-ratio confirmation", capacity_root, expected["capacity_ratio_confirmation"], checks)

    factorial_root = experiment_output / "thesis006-factorial"
    development_root = factorial_root / "development"
    confirmation_root = factorial_root / "confirmation"
    run_step("THESIS-006 development factorial (43,200 paths)", [
        py, str(EXPERIMENTS / "analyze_thesis006_factorial.py"),
        "--stage", "development", "--output-root", str(development_root),
    ], environment=env)
    run_step("THESIS-006 fresh-seed confirmation (172,800 paths)", [
        py, str(EXPERIMENTS / "analyze_thesis006_factorial.py"),
        "--stage", "confirmation", "--output-root", str(confirmation_root),
    ], environment=env)
    compare_artifacts("THESIS-006 confirmation", confirmation_root, expected["thesis006_confirmation"], checks)

    flow_root = experiment_output / "flow-withdrawal-sensitivity"
    run_step("Flow and withdrawal sensitivity (172,800 total paths)", [
        py, str(EXPERIMENTS / "run_flow_withdrawal_sensitivity.py"),
        "--output-root", str(flow_root), "--run-label", "anonymous-v0.8.12",
        "--stages", "development", "confirmation",
    ], environment=env)
    compare_artifacts("flow-withdrawal confirmation", flow_root, expected["flow_withdrawal_confirmation"], checks)

    pressure_root = experiment_output / "pressure-ratio-prediction"
    run_step("Configured pressure-ratio prediction (87,800 paths)", [
        py, str(EXPERIMENTS / "run_pressure_ratio_prediction.py"), "--output-root", str(pressure_root),
    ], environment=env)
    pressure_cases = one_file(pressure_root, "prediction_cases.csv.gz").parent
    run_step("Configured pressure-ratio R analysis", [
        rscript, str(EXPERIMENTS / "analyze_pressure_ratio_prediction.R"),
        str(pressure_cases), str(pressure_cases),
    ], environment=env)
    compare_artifacts("pressure-ratio prediction", pressure_cases, expected["pressure_ratio_prediction"], checks)

    realized_root = experiment_output / "realized-flow-pressure"
    run_step("Realized-flow prediction (87,800 paths)", [
        py, str(EXPERIMENTS / "run_realized_flow_pressure_prediction_r2.py"), "--output-root", str(realized_root),
    ], environment=env)
    realized_cases = one_file(realized_root, "prediction_cases.csv.gz").parent
    run_step("Realized-flow R analysis", [
        rscript, str(EXPERIMENTS / "analyze_realized_flow_pressure_prediction.R"),
        str(realized_cases), str(realized_cases),
    ], environment=env)
    compare_artifacts("realized-flow pressure", realized_cases, expected["realized_flow_pressure"], checks)

    hybrid_root = experiment_output / "hybrid"
    run_step("Held-out reduced-map evaluation", [
        py, str(EXPERIMENTS / "hybrid.py"), "--output", str(hybrid_root),
    ], environment=env)
    hybrid_summary = one_file(hybrid_root, "summary.json").parent
    hybrid_export_root = output_root / "hybrid-export"
    hybrid_web = hybrid_export_root / "web" / "hybrid-findings.json"
    hybrid_thesis = hybrid_export_root / "thesis"
    hybrid_web.parent.mkdir(parents=True)
    hybrid_thesis.mkdir(parents=True)
    run_step("Export held-out model results", [
        py, str(EXPERIMENTS / "export_hybrid.py"),
        "--run-dir", str(hybrid_summary),
        "--web-output", str(hybrid_web), "--thesis-output", str(hybrid_thesis),
    ], environment=env)
    compare_artifacts("held-out model exports", hybrid_thesis, expected["hybrid_export"], checks)

    status = "pass" if all(item["status"] == "match" for item in checks) else "fail"
    r_version = subprocess.run([rscript, "--version"], check=True, capture_output=True, text=True)
    report = {
        "package": "anonymous thesis evaluation bundle",
        "manuscript_revision": reference["manuscript_revision"],
        "status": status,
        "python_version": sys.version.split()[0],
        "rscript": (r_version.stdout or r_version.stderr).strip(),
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "checks": checks,
        "all_deterministic_outputs_match_accepted_reference": status == "pass",
    }
    report_path = output_root / "reproduction-report.json"
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\nReproduction {status.upper()}; {len(checks)} deterministic artifacts checked.", flush=True)
    print(f"Report: {report_path}", flush=True)
    return 0 if status == "pass" else 1


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        help="empty directory for regenerated runs; defaults to a new temporary directory",
    )
    args = parser.parse_args()
    output_root = args.output or Path(tempfile.mkdtemp(prefix="thesis-v0.8.12-reproduction-"))
    return reproduce(output_root)


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, RuntimeError, subprocess.CalledProcessError, json.JSONDecodeError) as error:
        print(f"Reproduction failed: {error}", file=sys.stderr)
        raise SystemExit(1)
