# Event-level realized-flow / correction-capacity prediction check, protocol 0.8.10-r2

**Status:** post-hoc model-conditional extension, frozen before accepted seeds 70800–71199 were run. Earlier simulator results motivated the question and candidate; this is not a preregistered thesis hypothesis. The experiment uses the zero-fee model 0.4.0 and does not constitute market evidence.

## Question and scope

Among paths with two consecutive end-of-tick observations inside the tracking band and five subsequent observations available, does a compact ratio of the **realized DEX price displacement during the recovery tick** to the arbitrage correction capacity available at that end-of-tick state improve five-tick departure prediction over the same additive model of raw state and realized flow inputs used in protocol 0.8.8-r2?

The event landmark is the second in-band end-of-tick observation. Predictors are computed only from the landmark tick and information available by its end. No future flow realization, future reserve, later arbitrage action, or outcome-derived feature is used. The target is any band departure over the next five end-of-tick observations. It is conditional on eligible recovered paths; assigned-path recovery and follow-up coverage are reported separately.

This test asks whether one prespecified nonlinear transformation helps the stated additive logistic model. Because the ratio is derived from observed inputs, any predictive gain would not establish new information beyond those inputs, a causal effect, a market-calibrated threshold, or general market predictability.

## Event-level candidate definition

Let (P_{t-1}) be the pool price (y/x) at the previous tick close. Let (P^{preA}_t) be the pool price from the active reserves immediately before arbitrage at the recovery tick. Define the realized within-tick DEX displacement as

[
d_t = log(P^{preA}_t/P_{t-1}).
]

This price ratio isolates pool movement before the current tick's arbitrage; it excludes the CEX reference return. A proportional liquidity withdrawal does not alter this price ratio.

At the recovery landmark, calculate remaining maximum arbitrage input in each token direction as the minimum of (i) the configured capacity fraction times the active reserve, or times the initial reserve when the cell uses an initial-reserve cap, (ii) the active reserve, and (iii) the arbitrage agent's remaining wallet inventory. If (d_t>0), the corrective direction is sell-x; if (d_t<0), it is buy-x. Let (q^c_t) be the corresponding remaining corrective input and (x_t) or (y_t) its active input reserve. Its maximum zero-fee log-price correction is (c_t=2log(1+q^c_t/x_t)) or (2log(1+q^c_t/y_t)), respectively.

When (c_t>0), define (R^{realized}_t=|d_t|/c_t). When (c_t=0), record the ratio as missing and set a separate zero-capacity indicator; do not impute a finite ratio. If (d_t=0) and (c_t>0), the ratio is zero. Export (d_t), (c_t), the corrective input direction, the ratio, and the missingness flag for auditing.

## Prior failed attempt and exclusion

Attempt 0.8.10-r1 used seeds 70400–70499 for fitting and 70500–70799 for confirmation. The simulations completed, but the analysis wrapper failed at provenance-manifest writing because it referenced the wrong analyzer filename. Provisional score exports were created but not inspected or used. The r1 outputs and source identities are preserved under the run directory and in `realized_flow_pressure_failed_attempt_0.8.10-r1.json`; all r1 seeds are excluded. The filename reference was fixed before this r2 protocol and its hashes were frozen.

## Frozen design

Use the same 576-cell factorial as protocol 0.8.8-r2 and the same deterministic SHA-256 cell split (425 model-fitting cells, 151 confirmation cells); retain all levels of every factor in both sets. Fit on 100 fresh seeds 70800–70899 in the 425 model-fitting cells (42,500 assigned paths). Evaluate on 300 disjoint seeds 70900–71199 in the 151 held-out cells (45,300 assigned paths). The two seed ranges do not overlap each other or prior frozen studies, including the 0.8.8-r2 pressure-ratio check and the 0.8.9-r3 flow/withdrawal sweep. One seed-specific noise schedule is shared across matched cells. The exact cell IDs, seed ranges, source hashes, and input hashes are written to a freeze manifest before the first path runs.

Every assigned path is retained. Ineligible paths contribute to recovery/coverage summaries but not to conditional model fitting or scoring. A path is eligible only if the first sustained return consists of two consecutive in-band end-of-tick states and five subsequent ticks remain in the horizon.

## Models and evaluation

Fit the same base-R binomial logistic regression and fixed additive raw predictor list as protocol 0.8.8-r2. The raw inputs include signed error, active reserves, capacity and adverse-order inputs, rule factors, CEX shock, observed signed net-buy pressure, and realized adverse landmark-tick flow fraction. Standardization constants come from the fitting stage only and are reused for confirmation.

The augmented model adds only (log(1+R^{realized}_t)) and the zero-capacity indicator. When capacity is zero, encode the transformed ratio as zero with its explicit indicator. No interaction, stepwise selection, threshold tuning, or model-family selection is allowed.

Primary metric: mean binary log loss. Secondary metric: Brier score. Compute paired augmented-minus-raw differences within each confirmation seed, then average equally across eligible seed clusters. Use 2,000 percentile-bootstrap resamples of confirmation seed IDs with replacement and RNG seed 20611129. Report assigned paths, sustained returns, eligible paths, positive outcomes, follow-up coverage, per-cell coverage, raw and augmented scores, the paired differences and intervals, and zero-capacity cases.

The fixed decision criterion is incremental predictive utility only if the upper endpoint of the primary paired log-loss interval is below zero. Secondary metrics are descriptive and cannot override the primary result. If the model fails to converge, the held-out sample is inestimable, or the ratio is undefined for every eligible fitting or confirmation case, stop and record the limitation; do not revise the feature after seeing confirmation results.

## Integrity, reproduction and interpretation

Hash this protocol, configuration, factorial/model configuration, simulator, cell builder, runner, and analyzer before simulation. Preserve all source/input copies, path-level assigned cases, fitted coefficients and scaling constants, per-seed predictions, cell summaries, outputs and checksums. Repeat the complete generation and analysis in a separate output root; numeric exports must match byte-for-byte before manuscript use.

The result remains conditional on the finite-horizon synthetic model, its rule grid, zero fees, event ordering, representative-agent policies, and recovery-eligible cohort. The candidate uses realized current-tick displacement and remaining current-state correction capacity; it is not a deployable forecast from market data or an operational rule.

## Reproduction commands

From the repository root:

```sh
python3 experiments/cex_dex_mvp/run_realized_flow_pressure_prediction_r2.py
Rscript experiments/cex_dex_mvp/analyze_realized_flow_pressure_prediction.R <run-directory>
```

Repeat both commands into a separate output root. Compare `prediction_cases.csv.gz`, `prediction_summary.csv`, `prediction_by_cell.csv`, `prediction_by_seed.csv`, `confirmation_predictions.csv`, and `model_coefficients.csv` byte-for-byte.

