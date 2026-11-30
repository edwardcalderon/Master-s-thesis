# THESIS-006 factorial robustness protocol 0.8.6-r1

**Status:** frozen 2026-11-29 before any runs in the seed ranges below. This is a new, synthetic, model-conditional factorial evaluation. The earlier H2 pressure-ratio hypothesis was developed after exploratory analyses; this protocol does not turn that history into a preregistered hypothesis or validate a market threshold.

## Question and scope

Within the current CEX/DEX simulator, how do initial pool depth, arbitrage-capacity basis and fraction, order scaling, panic behavior, the one-time liquidity-withdrawal rule, shock magnitude, and the tracking band jointly affect post-shock tracking and return persistence? The aim is to estimate interactions that the single-depth v0.8.6-r1 replication cannot separate.

All findings are conditional on model 0.4.0, its zero-fee assumptions, representative agent policies, 20-tick horizon, and fixed event order. The design is not an empirical market replay, forecast evaluation, universal capacity threshold, or production recommendation.

## Frozen factorial design

Use the current `abm_config.json` mechanics, except for the factor values listed here. The event sequence remains: apply the CEX shock; draw and execute the scheduled noise order; execute the trend or panic order; apply at most one proportional LP withdrawal if enabled and triggered; execute bounded arbitrage; record end-of-tick state.

| Factor | Levels |
| --- | --- |
| Initial depth multiplier | 0.5, 1.0, 2.0 |
| Arbitrage capacity fraction | 0.005, 0.03 |
| Capacity reference | Current input reserve; initial input reserve (fixed nominal cap, clipped by available inventory) |
| Order scaling | Fixed absolute order amounts across depths; amounts proportional to initial reserves |
| Panic policy | Configured panic order enabled; panic order disabled |
| LP policy | Static pool; configured one-time threshold withdrawal enabled |
| Negative CEX log shock | -0.015, -0.025, -0.10 |
| Tracking band (log error) | 0.003, 0.01 |

The shock levels bracket the configured 0.02 LP trigger with two near-threshold cases and include one larger stress case. Stochastic flow can move an individual path across that trigger; observed withdrawal incidence and tick are recorded. Shock sign remains negative to match the approved research question. No unlisted factor or model parameter is tuned after inspecting outcomes.

The complete design has 576 cells. For each seed, use the same pre-generated noise activity/side schedule in every cell, including paired arms. The seed is the independent unit; factor contrasts are paired within seed and averaged over the other balanced factors.

## Seed allocation and analysis stages

- Development/selection stage: seeds 5000–5099 (100 streams). This stage may be inspected only for implementation and invariant failures. It is excluded from every reported estimate and may not be used to choose factor levels or outcomes.
- Confirmation stage: seeds 5100–5399 (300 fresh streams). This is the only stage used for reported estimates. It does not overlap the earlier selection, confirmation, engineering, hybrid-map, or v0.8.6-r1 replication ranges.
- The confirmation stage contains 172,800 paths (576 cells × 300 seeds); the development stage contains 57,600 paths. Store path summaries rather than full 20-tick histories; retain measured event counters and output checksums.
- The runner must validate the 576 unique factor cells, seed disjointness, paired schedule reuse, output row counts, and asset-conservation invariant before exporting a completed stage.
- Any code or protocol correction after inspecting development-stage outcomes receives a new protocol identifier and a new, non-overlapping confirmation seed range. Never replace a completed output directory.

The 300 confirmation seeds per cell match the existing thesis cell size and provide paired uncertainty estimates over independent stochastic streams. The study is sized for conditional effect estimates across this specified grid, not rare-event threshold certification. Report 95% paired-seed intervals and cell-level support; do not promote an effect based only on a pooled mean or an interval excluding zero.

## Outcomes and reporting

For every path, calculate:

1. Integrated excess tracking error: `sum(max(abs(log_error_t) - band, 0))` over ticks 1–20.
2. Maximum absolute tracking error over ticks 1–20.
3. Whether two consecutive recorded end-of-tick errors return inside the band, the first confirmation tick, and whether a later departure occurs after that confirmation with at least one observable follow-up tick.
4. The unconditional later-departure indicator for every assigned path, plus conditional departure rate among recovered paths with follow-up and its recovery coverage.
5. Whether the one-time LP withdrawal occurred and its tick, panic and capital-limited order counts, and minimum/ending geometric depth.

Estimate paired-seed marginal differences for each factor level contrast: capacity fraction, LP rule, capacity reference, order scaling, panic policy, depth (2.0 vs 0.5), band width (0.01 vs 0.003), and shock magnitude (0.10 vs 0.015). Estimate these predeclared two-factor differences-in-differences: capacity × LP rule, depth × order scaling, depth × capacity reference, and panic × capacity. Average each contrast over the remaining balanced factor levels within seed before computing its mean and 95% t interval. Report the full cell summaries and seed-level contrast file. These intervals describe this fixed model grid; they are not market-level evidence or a confirmatory claim about universality.

Keep unconditional assigned-path rates primary for return/departure summaries. Display conditional rates only beside recovery-with-follow-up coverage; do not interpret recovered-path selection as a causal subgroup effect. Do not fit or select the pressure-ratio formula on the confirmation stage. The current work does not assess H3 forecasts or stability of the full stochastic simulator.

## Artifact integrity

Before either stage, record hashes for this protocol, the JSON specification, model and analysis sources. Each stage exports path summaries, cell summaries, paired marginal and interaction contrasts, a run manifest, Python/runtime versions, seed range, row counts, and SHA-256 hashes. Run each completed stage a second time in a fresh output directory and compare the numeric CSVs byte for byte before reporting computational reproducibility. Keep synthetic outputs separate from any empirical-data artifacts.
