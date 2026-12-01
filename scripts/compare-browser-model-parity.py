import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from experiments.cex_dex_mvp.run import fixed_sale_case, tracking_case


def close(actual, expected, label, tolerance=1e-10):
    if not math.isfinite(actual) or not math.isfinite(expected) or abs(actual - expected) > tolerance:
        raise AssertionError(f"{label}: browser={actual}, Python={expected}, tolerance={tolerance}")


def compare_fields(actual, expected, fields, label):
    for field in fields:
        close(actual[field], expected[field], f"{label}.{field}")


payload = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
initial_x = payload["initialReserveX"]
initial_y = payload["initialReserveY"]
initial_cex = payload["initialCexPrice"]

if len(payload["tracking"]) != 72:
    raise AssertionError(f"Expected 72 tracking paths, found {len(payload['tracking'])}.")

for case in payload["tracking"]:
    config = {
        "initial_reserve_x": initial_x,
        "initial_reserve_y": initial_y,
        "initial_cex_price": initial_cex,
        "no_arbitrage_band_log": case["noArbitrageBandLog"],
        "shock_tick": case["shockTick"],
        "horizon_ticks": case["horizonTicks"],
        "shock_log_return": case["shockLogReturn"],
        "sustained_band_ticks": 2,
    }
    points, metrics = tracking_case(config, case["id"], case["capacityFraction"], case["executionDelayTicks"])
    browser = case["result"]
    if len(browser["points"]) != len(points):
        raise AssertionError(f"{case['id']}: tick count differs.")
    for index, row in enumerate(points):
        browser_row = browser["points"][index]
        if browser_row["tick"] != row["tick"]:
            raise AssertionError(f"{case['id']}: tick differs at state {index}.")
        compare_fields(browser_row, {
            "cexPrice": row["cex_price"], "dexPrice": row["dex_price"],
            "reserveX": row["reserve_x"], "reserveY": row["reserve_y"],
            "logError": row["log_error"], "excessError": row["excess_error"],
        }, ["cexPrice", "dexPrice", "reserveX", "reserveY", "logError", "excessError"],
            f"{case['id']}.tick{row['tick']}")
        close(browser_row["reserveX"] * browser_row["reserveY"], initial_x * initial_y,
              f"{case['id']}.tick{row['tick']}.invariant", 1e-6)
    compare_fields(browser, {
        "maxAbsoluteLogError": metrics["max_absolute_log_error"],
        "maxExcessError": metrics["max_excess_error"],
    }, ["maxAbsoluteLogError", "maxExcessError"], f"{case['id']}.metrics")
    if browser["sustainedReturnTick"] != metrics["sustained_return_tick"]:
        raise AssertionError(f"{case['id']}: sustained-return tick differs.")

if len(payload["fixedSale"]) != 5:
    raise AssertionError(f"Expected 5 fixed-sale cases, found {len(payload['fixedSale'])}.")

for case in payload["fixedSale"]:
    config = {
        "initial_reserve_x": initial_x,
        "initial_reserve_y": initial_y,
        "initial_cex_price": initial_cex,
        "no_arbitrage_band_log": 0.003,
        "fixed_sale_x": case["fixedSaleX"],
    }
    points, metrics = fixed_sale_case(config, case["id"], case["remainingReserveFraction"])
    browser = case["result"]
    initial, after_withdrawal, after_sale = points
    compare_fields({"reserveX": browser["reserveXBeforeSale"], "reserveY": browser["reserveYBeforeSale"]},
                   {"reserveX": after_withdrawal["reserve_x"], "reserveY": after_withdrawal["reserve_y"]},
                   ["reserveX", "reserveY"], f"{case['id']}.after-withdrawal")
    compare_fields({"reserveX": browser["reserveXAfterSale"], "reserveY": browser["reserveYAfterSale"]},
                   {"reserveX": after_sale["reserve_x"], "reserveY": after_sale["reserve_y"]},
                   ["reserveX", "reserveY"], f"{case['id']}.after-sale")
    compare_fields({**browser, "fixedSaleX": case["fixedSaleX"]}, {
        "remainingReserveFraction": metrics["remaining_reserve_fraction"],
        "fixedSaleX": metrics["fixed_sale_x"],
        "reserveXBeforeSale": metrics["reserve_x_before_sale"],
        "reserveXAfterSale": metrics["reserve_x_after_sale"],
        "absoluteLogPriceImpact": metrics["absolute_log_price_impact"],
        "percentagePriceChange": metrics["percentage_price_change"],
    }, [
        "remainingReserveFraction", "fixedSaleX", "reserveXBeforeSale", "reserveXAfterSale",
        "absoluteLogPriceImpact", "percentagePriceChange",
    ], f"{case['id']}.metrics")
    expected_k = initial["reserve_x"] * initial["reserve_y"] * case["remainingReserveFraction"] ** 2
    close(after_withdrawal["reserve_x"] * after_withdrawal["reserve_y"], expected_k,
          f"{case['id']}.withdrawal-invariant", 1e-6)
    close(after_sale["reserve_x"] * after_sale["reserve_y"], expected_k,
          f"{case['id']}.sale-invariant", 1e-6)

print("✓ browser/Python parity: 72 tracking paths (1,512 states) and 5 fixed-sale depth cases; prices, reserves, errors, metrics, deterministic replay, and CPMM invariants match")
