#!/usr/bin/env python3
"""Create descriptive, equal-context summaries from the frozen cell table."""
from __future__ import annotations

import argparse
import csv
import statistics
from pathlib import Path

FACTORS = (
    "noise_activity_probability",
    "lp_policy",
    "lp_trigger",
    "depth_scale",
    "capacity_fraction",
    "shock_log_return",
    "panic_enabled",
)
OUTCOMES = {
    "peak_absolute_log_error": "mean_maximum_absolute_log_error",
    "integrated_absolute_excess_error": "mean_integrated_absolute_excess_error",
    "sustained_return_rate": "sustained_return_rate",
    "five_tick_followup_coverage": "five_tick_followup_coverage",
    "unconditional_five_tick_departure_rate": "unconditional_five_tick_departure_rate",
}


def summarize(input_path: Path, output_path: Path) -> None:
    with input_path.open(encoding="utf-8", newline="") as handle:
        cells = list(csv.DictReader(handle))
    if len(cells) != 432 or any(int(row["seed_count"]) != 300 for row in cells):
        raise ValueError("expected all 432 confirmation cells with 300 seeds each")
    lookup = {tuple(row[name] for name in FACTORS): row for row in cells}
    if len(lookup) != len(cells):
        raise ValueError("duplicate factorial cell in input")

    contrasts: list[dict[str, object]] = []

    def add(family: str, label: str, first_level: str, second_level: str,
            factor: str, first_value: str, second_value: str) -> None:
        matched: list[tuple[dict[str, str], dict[str, str]]] = []
        for row in cells:
            if row[factor] != first_value:
                continue
            other = dict(row)
            other[factor] = second_value
            if factor == "lp_policy":
                other["lp_trigger"] = "" if second_value == "static" else second_value.removeprefix("withdraw_")
            key = tuple(other[name] for name in FACTORS)
            if key not in lookup:
                raise ValueError(f"missing matched cell for {label}: {key}")
            matched.append((row, lookup[key]))
        expected = 108 if factor == "lp_policy" else 144
        if len(matched) != expected:
            raise ValueError(f"{label}: expected {expected} matched contexts, got {len(matched)}")
        for outcome, field in OUTCOMES.items():
            values = [float(a[field]) - float(b[field]) for a, b in matched]
            contrasts.append({
                "contrast_family": family,
                "contrast": label,
                "first_level": first_level,
                "second_level": second_level,
                "outcome": outcome,
                "matched_contexts": len(values),
                "mean_context_difference": statistics.mean(values),
                "minimum_context_difference": min(values),
                "maximum_context_difference": max(values),
                "uncertainty_note": "descriptive context range; not a confidence interval",
            })

    for threshold in ("0.01", "0.02", "0.04"):
        policy = f"withdraw_{threshold}"
        add("withdrawal_vs_static", f"{policy}_minus_static", policy, "static",
            "lp_policy", policy, "static")
    for probability in ("0.35", "1.0"):
        add("flow_vs_baseline", f"p{probability}_minus_p0.7", f"p={probability}", "p=0.7",
            "noise_activity_probability", probability, "0.7")

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(contrasts[0]))
        writer.writeheader()
        writer.writerows(contrasts)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    summarize(args.input, args.output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
