# Manuscript changelog

Revision history of the bilingual thesis manuscript, newest first. Each revision applies to the English and Spanish editions together and is archived under [`versions/`](versions/) with its sources and paired PDFs ([PDF archive](versions/PDF_ARCHIVE.md)).

Manuscript revisions are independent of the workspace/editorial UI version recorded in the root [CHANGELOG.md](../CHANGELOG.md). New entries are written by `pnpm release:patch -- --manuscript`, and the root READMEs mirror the newest one. [Español](CHANGELOG.es.md). An entry describes a revision that is published only once its `manuscript-vX.Y.Z` tag exists on GitHub. Entries before v0.8.17 were backfilled from their archived `SNAPSHOT.md` records; no snapshot or tag exists for v0.8.15 or v0.8.16.

## [v0.8.20] - 2026-12-21

### Summary

- Rewrites the manuscript around the approved proposal: the approved title, research question, general objective and OE1-OE6 are the controlling wording, the ODD specification, experimental design, results, discussion and conclusions are reorganized into eight chapters, and earlier results are kept as supporting analyses.

## [v0.8.19] - 2026-12-18

### Summary

- Restore the approved proposal title and prepare current objective and question wording for directors' review

## [v0.8.18] - 2026-12-18

### Summary

- Adopt the five approved objective rewordings (general objective and OE1-OE4) as research decision RC-2026-12-17-objective-wording, approved by the main maintainer. The general objective leads with the scientific outcome; OE1 states the simulator deliverable and its verification criteria; OE2 separates the derived isolated-pool benchmark from the simulated comparison; OE3 aligns with the completed 576-cell factorial; OE4 states the distinct prediction targets and horizons and the known-future-reference-path limitation. Dependent text is aligned. No research question, proposition, factor level, result or forecast-work authorization changes.

## [v0.8.17] - 2026-12-13

### Summary

- Use compact D and C price superscripts in both editions and spell out decentralized exchange (DEX) and centralized exchange (CEX) in the notation summary.

## [v0.8.14] - 2026-12-02

### Summary

- Clarify the two no-panic persistence checks and their capacity rules.

## [v0.8.13] - 2026-12-01

### Summary

- Clarify the bilingual thesis contribution and evidence limits; align manuscript, research-site summaries, and reproducible browser evidence.

## [v0.8.12] - 2026-11-30

### Summary

- Correct the realized-flow protocol when within-tick DEX displacement is zero, regenerate the 87,800 assigned paths, and report the corrected held-out result: the log-loss criterion is not met (difference +0.000585, 95% seed-cluster interval [-0.000241,+0.001347]).
- Repair the anonymous reproduction bundle's protocol SHA-256 pins; all 50 pinned deterministic artifacts match on rerun.

## [v0.8.11] - 2026-11-30

### Summary

- Replace the broad novelty framing with a six-dimension comparison (mechanism, data, unit of analysis, frictions, intervention, validation) and align the contribution hierarchy across both editions. No new experiments or evidence.

## [v0.8.10] - 2026-11-30

### Summary

- Add the fresh-seed event-level realized-flow pressure prediction check (protocol 0.8.10-r2, 45,300 held-out paths): the realized displacement/correction ratio did not improve the additive raw-input model. This is synthetic, post-hoc evidence under the zero-fee model.

## [v0.8.9] - 2026-11-30

### Summary

- Add the stochastic-flow and LP-withdrawal sensitivity sweep (432 cells, 300 fresh confirmation seeds, 129,600 paths), reproduced byte for byte; effects vary by matched context and no market-calibrated threshold is established.

## [v0.8.8] - 2026-11-30

### Summary

- Add the held-out pressure-ratio prediction check (151 unseen cells, 300 fresh seeds, 87,800 assigned paths): the ratio feature did not meet the predeclared log-loss criterion. Conditional evidence from the synthetic simulator, not market validation.
