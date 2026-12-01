#!/usr/bin/env python3
"""Compare the browser stochastic model with the frozen Python 0.4.0 reference."""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXPERIMENT = ROOT / "experiments/cex_dex_mvp"
sys.path.insert(0, str(EXPERIMENT))

from abm import make_noise_schedule, run_condition, validate  # noqa: E402


TOLERANCE = 1e-9
POINT_FIELDS = {
    "event": "event",
    "cexPrice": "cex_price",
    "cexLogReturn": "cex_log_return",
    "dexPrice": "dex_price",
    "reserveX": "reserve_x",
    "reserveY": "reserve_y",
    "logError": "log_error",
    "excessError": "excess_error",
    "normalizedNetBuyPressure": "normalized_net_buy_pressure_z",
    "noiseSide": "noise_order_side",
    "noiseRequested": "noise_order_requested",
    "noiseInput": "noise_order_input",
    "trendSide": "trend_order_side",
    "trendRequested": "trend_order_requested",
    "trendInput": "trend_order_input",
    "panicFired": "panic_order_fired",
    "lpWithdrawn": "lp_withdrawal_applied",
    "arbitrageEvent": "arbitrage_event",
    "arbitrageCandidateSide": "arbitrage_candidate_side",
    "activeReserveXBeforeArbitrage": "active_reserve_x_before_arbitrage",
    "activeReserveYBeforeArbitrage": "active_reserve_y_before_arbitrage",
    "logErrorBeforeArbitrage": "log_error_before_arbitrage",
    "arbitrageEffectiveCapacityFraction": "arbitrage_effective_capacity_fraction",
    "arbitrageAvailableInputCapacity": "arbitrage_available_input_capacity",
    "arbitrageOrderRequested": "arbitrage_order_requested",
    "arbitrageOrderInputUsed": "arbitrage_order_input_used",
    "walletXTotal": "wallet_x_total",
    "walletYTotal": "wallet_y_total",
    "noiseWalletX": "noise_wallet_x",
    "noiseWalletY": "noise_wallet_y",
    "trendPanicWalletX": "trend_panic_wallet_x",
    "trendPanicWalletY": "trend_panic_wallet_y",
    "arbitrageWalletX": "arbitrage_wallet_x",
    "arbitrageWalletY": "arbitrage_wallet_y",
    "systemXTotal": "system_x_total",
    "systemYTotal": "system_y_total",
    "systemXConservationError": "system_x_conservation_error",
    "systemYConservationError": "system_y_conservation_error",
}
SUMMARY_FIELDS = {
    "maximumAbsoluteLogError": "maximum_absolute_log_error",
    "meanAbsoluteLogError": "mean_absolute_log_error",
    "maximumExcessError": "maximum_excess_error",
    "cumulativeExcessError": "cumulative_excess_error",
    "sustainedReturnTick": "sustained_return_tick",
    "minimumGeometricDepth": "minimum_geometric_depth",
    "endingGeometricDepth": "ending_geometric_depth",
    "lpWithdrawalApplied": "lp_withdrawal_applied",
    "lpWithdrawalTick": "lp_withdrawal_tick",
    "noiseOrders": "noise_orders",
    "trendOrders": "trend_orders",
    "panicOrders": "panic_orders",
    "arbitrageOrders": "arbitrage_orders",
    "capitalLimitedOrders": "capital_limited_orders",
    "systemXConservationError": "system_x_conservation_error",
    "systemYConservationError": "system_y_conservation_error",
}


def compare_value(actual, expected, label: str) -> None:
    if isinstance(expected, (int, float)) and not isinstance(expected, bool):
        if actual is None or not math.isfinite(float(actual)) or abs(float(actual) - float(expected)) > TOLERANCE:
            raise AssertionError(f"{label}: browser={actual}, Python={expected}, tolerance={TOLERANCE}")
    elif actual != expected:
        raise AssertionError(f"{label}: browser={actual!r}, Python={expected!r}")


def main() -> int:
    payload = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    config = payload["config"]
    validate(config)
    cases = payload["cases"]
    compared_points = 0
    role_counts = {"noise": 0, "trend": 0, "panic": 0, "withdrawal": 0, "arbitrage": 0}

    for case in cases:
        rows, expected_summary = run_condition(
            config=config,
            shock=case["shock"],
            seed=case["seed"],
            scenario=case["id"],
            capacity=case["capacity"],
            adaptive_lp=case["adaptiveLp"],
            noise_schedule=make_noise_schedule(config, case["seed"]),
            capacity_reference=case["capacityReference"],
        )
        actual = case["result"]
        if len(actual["points"]) != len(rows):
            raise AssertionError(f"{case['id']}: expected {len(rows)} states, got {len(actual['points'])}.")
        for point_index, expected_row in enumerate(rows):
            actual_row = actual["points"][point_index]
            label = f"{case['id']}.tick{expected_row['tick']}"
            compare_value(actual_row["tick"], expected_row["tick"], f"{label}.tick")
            for browser_field, python_field in POINT_FIELDS.items():
                compare_value(actual_row[browser_field], expected_row[python_field], f"{label}.{browser_field}")
            compared_points += 1
            role_counts["noise"] += int(expected_row["noise_order_input"] is not None and expected_row["noise_order_input"] > 0)
            role_counts["trend"] += int(expected_row["trend_order_input"] is not None and expected_row["trend_order_input"] > 0 and not expected_row["panic_order_fired"])
            role_counts["panic"] += int(expected_row["panic_order_fired"])
            role_counts["withdrawal"] += int(expected_row["lp_withdrawal_applied"])
            role_counts["arbitrage"] += int(expected_row["arbitrage_order_input_used"] is not None and expected_row["arbitrage_order_input_used"] > 0)

        actual_summary = actual["summary"]
        for browser_field, python_field in SUMMARY_FIELDS.items():
            compare_value(actual_summary[browser_field], expected_summary[python_field], f"{case['id']}.summary.{browser_field}")
        compare_value(actual_summary["lpPolicy"], expected_summary["lp_policy"], f"{case['id']}.summary.lpPolicy")
        compare_value(actual_summary["arbitrageCapacityReference"], expected_summary["arbitrage_capacity_reference"], f"{case['id']}.summary.arbitrageCapacityReference")

    if not all(role_counts.values()):
        raise AssertionError(f"Parity matrix failed to exercise every role/action category: {role_counts}")
    print(
        f"✓ model {config['model_version']} browser/Python seeded parity: "
        f"{len(cases)} paths, {compared_points} tick states, role actions {role_counts}; "
        "event order, prices, reserves, wallets, metrics, replay determinism, and conservation match"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
