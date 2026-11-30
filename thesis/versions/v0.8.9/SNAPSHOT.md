# Snapshot record: v0.8.9

- Preserves the complete bilingual manuscript source and the completed stochastic-flow / LP-withdrawal sensitivity sweep.
- The accepted protocol is `experiments/cex_dex_mvp/FLOW_WITHDRAWAL_SENSITIVITY_PROTOCOL_0.8.9-r3.md`: 432 cells, 100 development seeds excluded, 300 fresh confirmation seeds and 129,600 confirmation paths.
- The confirmation run was repeated independently; its four numeric exports matched byte for byte. Artifacts and event landmarks are under `data/flow_withdrawal_sensitivity/`.
- Failed r1/r2 attempts and their disjoint seed ranges are recorded and excluded.
- Effects vary by matched context; the sweep does not establish a market-calibrated threshold or rule.
- The earlier v0.8.8 held-out pressure-ratio check and THESIS-006 factorial remain preserved.
- Workspace version `v0.1.11` is an unpublished candidate; issues #14 and #15 remain open, with no release tag created.
