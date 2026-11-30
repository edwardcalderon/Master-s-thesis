# Event-level realized-flow pressure prediction (0.8.10-r2)

This synthetic held-out check compares the prespecified additive raw-input logistic model with the same model plus a compact ratio of realized within-tick DEX price displacement to remaining opposite-direction correction capacity. The candidate uses the recovery tick only; its five-tick outcome follows that landmark. It is a model-conditional prediction check, not market validation or evidence of an operational rule.

## Accepted design and result

- Protocol: `protocol_0.8.10-r2.md`; exact configuration: `configuration_0.8.10-r2.json`.
- 425 fitting cells × 100 fresh seeds (42,500 paths); 151 held-out cells × 300 fresh seeds (45,300 paths).
- The full fitting/confirmation cases, scores, coefficients, cell/seed summaries, frozen manifests, source copies, and run manifests are under `primary/` and `repeat/`.
- The six numeric analysis exports reproduce byte-for-byte; SHA-256 values and seed assignments are in `reproducibility_0.8.10-r2.json`.
- Confirmation had 38,646 eligible recovery paths (85.31% follow-up coverage) and 14,864 five-tick departures (38.46% among eligible paths). Correcting the zero-displacement rule changed 33,683 of 74,672 eligible fitting/confirmation cases from a false zero-capacity flag to $R^{realized}_t = 0$; no eligible confirmation case had genuinely zero correction capacity. The augmented-minus-raw log-loss difference is +0.000585 (95% seed-cluster bootstrap interval [-0.000241, +0.001347]); the Brier difference is +0.000243 ([+0.000072, +0.000417]). The ratio does not meet the prespecified log-loss improvement criterion.
- Protocol 0.8.10-r1 used seeds 70400–70799 but failed at the final provenance step due to a stale analyzer filename. Its score exports were not inspected or accepted; the complete failed run is retained in `excluded_r1/` for audit only. The exclusion record is `excluded_r1_attempt.json`; those seeds are forbidden in r2 and later estimates.

## Reproduce

From repository root, use the frozen scripts copied in either run directory or the corresponding source files in `experiments/cex_dex_mvp/`:

```sh
python3 experiments/cex_dex_mvp/run_realized_flow_pressure_prediction_r2.py --output-root /tmp/flow-pressure-primary
Rscript experiments/cex_dex_mvp/analyze_realized_flow_pressure_prediction.R <run-directory>
python3 experiments/cex_dex_mvp/run_realized_flow_pressure_prediction_r2.py --output-root /tmp/flow-pressure-repeat
Rscript experiments/cex_dex_mvp/analyze_realized_flow_pressure_prediction.R <repeat-run-directory>
```

All outputs remain conditional on the zero-fee simulator, frozen factors and event order, the recovery-eligible cohort, and the stated additive model. The ratio is a deterministic summary of observed simulator inputs; no claim of independent information or market predictability is made.
