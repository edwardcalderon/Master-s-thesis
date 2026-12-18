# Stochastic-flow and withdrawal-threshold sensitivity, protocol 0.8.9-r3

## Purpose and scope

This fresh-seed synthetic experiment measures how stochastic noise-flow intensity and the one-time liquidity-provider withdrawal threshold change tracking error, sustained-return coverage, and five-tick post-return departures. It follows the completed THESIS-006 factorial and pressure-ratio prediction check. It does not estimate a market effect, identify a general AMM law, or validate an operating threshold.

The model is the fee-free CEX/DEX agent-based simulator at model version 0.4.0. Event ordering is unchanged: reference shock, scheduled noise order, trend or panic order, optional one-time proportional LP withdrawal, bounded arbitrage, then state recording. The complete executable state is the pool reserves, CEX reference, four agent wallets, panic-order count, withdrawal flag, sustained-band streak, and exogenous noise schedule. The extension changes only configured values and adds read-only pre-arbitrage event fields; it does not change transition rules.

## Frozen factorial

The design has 432 unique cells:

- Noise-trader activity probability: 0.35, 0.70, 1.00. The requested order fraction is held to the baseline absolute size (0.004 of depth-1 initial reserve); depth scaling follows the existing fixed-absolute-order convention.
- LP policy: static, or a one-time withdrawal trigger at absolute log tracking error 0.01, 0.02, or 0.04. A withdrawal leaves 55% of each active reserve. The static policy is the matched no-withdrawal control.
- Initial depth scale: 0.5, 1.0, 2.0.
- Per-tick arbitrage capacity: 0.005 or 0.03 of current active input reserves.
- CEX shock log return: -0.015, -0.025, or -0.10 at tick 1.
- Panic order: enabled or disabled. Disabled sets the panic order maximum to zero while leaving the trend rule unchanged.

All other mechanics and parameters stay at the frozen `abm_config.json` defaults. The flow schedule is generated once per seed and activity-probability level and reused across every depth, shock, capacity, and LP-policy cell. Seed-specific active and side draws are therefore common across matched cells. 

## Seed allocation and execution

- Development/implementation stage: seeds 84000–84099 (100 seeds; 43,200 paths). These data are excluded from inferential summaries and are not used to select or tune the design.
- Confirmation stage: seeds 84100–84399 (300 fresh seeds; 129,600 paths). This is the sole confirmation range.
- The ranges are disjoint from all prior manuscript experiments, including pressure-prediction seeds 70000–70399. The one-path implementation diagnostic at seed 999999 is explicitly excluded. Earlier r1 and r2 attempts are excluded in full. The r1 attempt touched provisional seeds 80000–80399 and stopped after exceeding the sandbox memory limit. The r2 run completed every path but failed while serializing heterogeneous paired-contrast rows because its CSV header omitted a factor used by the second contrast family; no r2 summaries are accepted. Seeds 83000–83399 are therefore forbidden. The r3 writer now emits the ordered union of row fields, and its source is frozen before these new seeds are run.
- Execute every configured cell with no early stopping. Do not drop cells for low recovery or unfavorable outcomes.
- Repeat the complete confirmation stage in a separate output directory. Compare every numeric path, event, cell, and contrast export byte for byte after stable row ordering.

## Outcomes and summaries

For every assigned path, retain peak absolute log tracking error, integrated absolute excess error, sustained-return status/tick, whether a five-tick follow-up after the second in-band observation is available, five-tick departure, any later departure through the horizon, LP-withdrawal status/tick, executed noise/trend/panic/arbitrage order counts, maximum and mean absolute realized signed net-buy pressure, cumulative signed net-buy pressure, minimum depth, and pre-arbitrage reserves/error/capacity/actual arbitrage input at recorded event landmarks.

Primary outcomes are peak absolute error and integrated absolute excess error across all assigned paths. Secondary outcomes are sustained-return rate, five-tick departure per assigned path, recovery/follow-up coverage, and departure conditional on eligible recovery. Always report the eligible denominator and coverage beside conditional rates. Capture event snapshots after the reference shock, at LP withdrawal, at the confirmed sustained return, and at the first following departure when each event exists. The snapshots include the event sequence, realized signed flow, active reserves, pre-arbitrage error and available/used capacity.

For confirmation, report all cell-level outcomes. Estimate paired seed-level differences for each non-static threshold versus static at matched flow, depth, capacity, shock, and panic settings, and each flow level versus 0.70 at matched policy and other settings. Report mean paired differences and two-sided 95% Student-t intervals across the 300 seed clusters. These intervals are descriptive; do not select claims by p-value or label a threshold universal. No post-hoc pooled replacement is permitted for a cell with low eligibility.

## Data handling and decision rules

Do not classify a failure or low eligibility as an exit. Report simulation failures separately, preserve all assigned-path rows, and halt if model invariants fail. The runner records protocol/config/source hashes, runtime, seed ranges, cell counts, denominators, output hashes, and the independent rerun comparison. If any source change affects data or outputs after the freeze, version the protocol and use a new untouched confirmation seed range.

Interpret any threshold or flow contrast only within this synthetic grid. The experiment does not include fees, gas, latency, external order books, searcher competition, or synchronized historical market events. The pressure ratio remains a mechanistic summary; this sweep is not by itself a test that a ratio predicts beyond event-level raw inputs.
