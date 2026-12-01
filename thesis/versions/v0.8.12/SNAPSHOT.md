# Snapshot record: v0.8.12

- Preserves the bilingual manuscript and reproducibility artifacts for revision v0.8.12.
- Corrects the implementation of the frozen realized-flow protocol when within-tick DEX displacement is zero: with positive capacity, the realized ratio is zero and the zero-capacity flag is false.
- Regenerates the 87,800 assigned paths, paired R analyses, and independent repeat. The 33,683 zero-displacement cases among 74,672 eligible fitting and confirmation paths are encoded as zero ratios.
- Reports the corrected held-out log-loss difference (+0.000585; 95% seed-cluster interval [-0.000241,+0.001347]) and Brier difference (+0.000243; [+0.000072,+0.000417]); the protocol's primary improvement criterion is not met.
- Repairs the anonymous reproduction bundle's protocol SHA-256 pins by restoring the exact frozen protocol bytes.
- Verifies the anonymous reproduction bundle end to end; all 50 pinned deterministic artifacts match on rerun.
- The research question is unchanged. Project version v0.1.12 was merged into main by PR #19; no corresponding Git tag or GitHub release is published.
- English and Spanish sources, figures, data, and build instructions are stored here. Named PDFs are rebuilt from these sources; blinded review PDFs are archived under `build/`. The LaTeX source remains the primary revision record.
- Blinded PDF record: English, 72 pages, SHA-256 `05c9643a285d1f96bd872d3721fbc2990eae65d705ae0c18cb7f81bf39e265e4`; Spanish, 77 pages, SHA-256 `07ea289dd0b1e6a5aa0f4fdd12b30a37dd6ac49c5de3f14e9d60957a454e62b0`.
