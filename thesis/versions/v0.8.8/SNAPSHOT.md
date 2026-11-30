# Snapshot record: v0.8.8

- Preserves the complete bilingual manuscript source and the held-out pressure-ratio prediction check.
- The prediction protocol is `experiments/cex_dex_mvp/PRESSURE_RATIO_PREDICTION_PROTOCOL_0.8.8-r2.md`; it was frozen before the final fitting and confirmation runs.
- The check uses 425 fitting cells and 100 fitting seeds, then evaluates on 151 unseen factorial cells and 300 fresh confirmation seeds (87,800 assigned paths).
- The ratio feature did not meet the predeclared held-out log-loss improvement criterion and worsened Brier score. This is conditional evidence from the synthetic simulator, not market validation.
- Full path and summary artifacts, run manifests, and the bytewise two-run check are preserved under `data/pressure_ratio_prediction/`.
- THESIS-006 factorial evidence from v0.8.7 is retained in this snapshot.
- Workspace release `v0.1.11` remains an unpublished candidate; issues #14 and #15 remain open, with no release tag created.
