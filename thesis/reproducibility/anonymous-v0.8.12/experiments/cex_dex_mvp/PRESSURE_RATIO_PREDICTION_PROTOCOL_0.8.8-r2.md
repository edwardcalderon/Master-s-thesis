# Recovery-state pressure ratio prediction check, protocol 0.8.8-r2

**Status:** frozen 2026-11-29 before running seeds 70000–70399. Revision 0.8.8-r1 was superseded before any experiment run; a single implementation smoke check used seed 60100, so its full provisional range 60000–60399 is excluded. This is a synthetic, model-conditional prediction check. The pressure-ratio formula was developed after earlier simulator results; this protocol does not make it a preregistered thesis hypothesis, an empirical market threshold, or a test of new information beyond its inputs.

## Question and estimand

Among paths that have just completed two consecutive end-of-tick observations inside the configured tracking band, and that have at least five ticks remaining, does a fixed recovery-state pressure-ratio feature improve prediction of any band departure during the next five ticks relative to a prespecified additive logistic model of the raw state and configured flow variables?

The prediction landmark is the second in-band observation. Predictors use only information observed by the end of that tick, plus the already specified model configuration and current agent inventories. The outcome covers the following five end-of-tick observations. No future flow realization, future reserve, later arbitrage event, or outcome-derived feature may enter a predictor. The target is a conditional five-tick simulator outcome among eligible recovered paths. Report eligibility and recovery coverage for every assigned path and cell; the conditional prediction score does not describe non-recovered paths.

The ratio is a deterministic transform of observed state and configured maximum order sizes. Any gain can therefore support the ratio as a compact nonlinear summary relative to the specified additive model only. It cannot establish information-theoretic novelty or incremental information beyond a sufficiently flexible model of the same inputs.

## Frozen simulator design

Use the model 0.4.0 event ordering and the 576-cell factorial in `thesis006_factorial_config.json`: depth, capacity fraction and reference, order scaling, panic, LP withdrawal, shock magnitude, and band width. The recovery-prediction runner adds read-only agent-wallet snapshots to end-of-tick records; it does not change transition rules, random schedules, or agent actions.

Split factor cells before running. Serialize each cell's eight factorial factors as a sorted compact JSON object, hash its UTF-8 bytes with SHA-256, and assign the cell to confirmation when the first eight hexadecimal digits interpreted as an integer are divisible by four. This yields 151 confirmation cells and 425 model-fitting cells; all levels of every factor must occur in both sets. Publish the exact cell IDs in the run manifest.

- Model-fitting stage: seeds 70000–70099, all 425 model-fitting cells (42,500 assigned paths). Fit both fixed-form models on eligible recovery landmarks only. Do not report these data as validation estimates.
- Confirmation stage: seeds 70100–70399, all 151 held-out cells (45,300 assigned paths). These seeds and joint factor cells are not used to fit the models. Generate and reuse one noise schedule per seed across every cell in each stage.
- The stages do not overlap prior configured experiment ranges, the excluded draft range 60000–60399, or each other. The runner records all pre-run hashes and cell/seed assignments to a freeze manifest before simulating the first path. Do not inspect confirmation outcomes before model fitting and source hashes are fixed.
- Every assigned path appears in the path export, including paths without a qualifying recovery landmark. Record the unconditional five-tick departure indicator as zero for an ineligible path only for assigned-path incidence summaries; never use those ineligible rows to fit or score the conditional prediction models.

## Feature definitions

Let `e` be the signed log-price error at the landmark, `x,y` the active reserves, and `δ` the cell's band width. Record actual landmark-tick signed net-buy pressure, noise and trend order inputs, panic and LP events, CEX shock, factor settings, each agent's remaining inventory, and active reserves.

For each input direction, calculate a one-tick upper-envelope adverse order from the model's configured maximum noise order, capped by the noise agent's remaining inventory, plus the larger applicable trend or still-available panic order, capped by the trend/panic agent's remaining inventory. Panic and trend are mutually exclusive in the simulator. The envelope assumes noise is active and its side aligns adversely; it is a configured maximum, not an expected or realized future flow. For the quote-input direction, panic contributes no buy-x order.

For each correcting arbitrage input direction, calculate available input as the smaller of (a) the capacity fraction times the active reserve for `current_reserves`, or times the cell's initial reserve for `initial_reserves`, and (b) the arbitrage agent's remaining inventory. Also cap by the active reserve. Under the zero-fee constant-product mechanics, the maximum log-price correction is `2 log(1 + available_input / active_input_reserve)`. Pair adverse sell-x flow with correcting arbitrage buy-x capacity, and adverse buy-x flow with correcting arbitrage sell-x capacity. The adverse-flow log-price impact is `2 log(1 + maximum_adverse_input / active_input_reserve)`.

Choose the adverse direction opposite the signed tracking error: sell-x when `e < 0`, buy-x when `e > 0`; at exact zero, use the larger of the two directionally paired ratios. Define `R_rec` as the selected maximum adverse-flow impact divided by the selected opposite-direction maximum available correction. If no correction inventory is available, encode `R_rec` as missing and record a separate zero-capacity indicator; do not replace it with an arbitrary finite ratio. The fitted feature is `log(1 + R_rec)` when defined.

The raw-input baseline uses this fixed additive feature list, with means and standard deviations estimated only from the fitting stage: signed error divided by band; log active x and y reserves; log available arbitrage input divided by each token's initial reserve, for x and y; log upper-envelope adverse order input divided by each token's initial reserve, for x and y; capacity fraction; initial-reserve-capacity indicator; depth scale; reserve-proportional-order indicator; panic-enabled indicator; adaptive-LP indicator; LP-withdrawn-by-landmark indicator; panic-fired-at-landmark indicator; absolute shock; band width; observed signed net-buy pressure; and realized adverse landmark-tick flow fraction. Log fractions use `log(1 + fraction)`. The augmented model adds only `log(1 + R_rec)` and the zero-capacity indicator. When `R_rec` is undefined, retain the path, leave the raw ratio blank, set its model-transformed ratio feature to zero, and set the zero-capacity indicator to one. This explicit missingness encoding avoids assigning an arbitrary ratio and keeps zero-capacity paths in evaluation. The feature list, transformations, and model family may not be selected or revised from these outcomes.

## Models and evaluation

Fit two binomial logistic regressions using base R `stats::glm`, with an intercept, the exact raw feature list above, and no interactions or stepwise selection. The augmented model adds the fixed ratio features. Standardize continuous predictors with model-fitting-stage means and standard deviations; use those same constants for confirmation data. Include eligible zero-capacity paths using the missingness encoding above and report their count.

Primary metric: mean binary log loss. Secondary metric: mean Brier score. Compare paired confirmation predictions from the two models. First calculate each metric's paired difference (`augmented minus raw`) within each confirmation seed, averaging eligible paths equally within that seed; then average these seed-level differences equally across seeds with eligible cases. Use 2,000 percentile bootstrap resamples of confirmation seed IDs, with replacement, using R RNG seed 20611129. The same resampled seed IDs apply to both models and both metrics. Report the metric for each model, paired difference, 95% seed-cluster bootstrap interval, eligible paths, positive outcomes, unique seeds represented, mean recovery eligibility, and per-cell coverage and metrics. Do not use an unclustered path-level interval.

The prespecified decision is that the ratio feature shows incremental predictive utility relative to this baseline only if the upper endpoint of the primary paired log-loss interval is below zero. Brier score, calibration, coefficient signs, and cell-level estimates are descriptive; no result may be promoted on a secondary metric alone. If models fail to converge, there are no eligible held-out cases, or the ratio is undefined for all eligible cases, report the evaluation as not estimable and do not alter the protocol or choose a new model after seeing confirmation outcomes.

## Integrity and interpretation

Hash this protocol, configuration, model configuration, `abm.py`, the factorial cell builder, this runner, and the R analyzer before the first simulation. Preserve path-level records, factor-cell assignment, model coefficients and standardization constants, package/runtime versions, metrics, seed bootstrap results, and SHA-256 hashes. Re-run the full frozen pipeline into an independent output directory; numeric exports must match byte-for-byte before results are used in a manuscript.

All results remain conditional on the synthetic, zero-fee model, its representative agent policies, finite horizon, specified event ordering, factor levels, and this feature model. This check is not empirical validation, causal identification, an operational threshold, or evidence of market predictability. It does not cover random-flow-strength or withdrawal-trigger sweeps; those remain in the broader THESIS-006 follow-up.

## Reproduction commands

From the repository root, generate the frozen fitting and confirmation cases with:

```sh
python3 experiments/cex_dex_mvp/run_pressure_ratio_prediction.py
```

Then run the printed output directory through the fixed analysis:

```sh
Rscript experiments/cex_dex_mvp/analyze_pressure_ratio_prediction.R <run-directory>
```

Repeat both commands with a fresh output root. Compare `prediction_cases.csv.gz`, `prediction_summary.csv`, `prediction_by_cell.csv`, `prediction_by_seed.csv`, `confirmation_predictions.csv`, and `model_coefficients.csv` byte-for-byte; timestamped manifests are provenance records and are not bytewise comparison targets.
