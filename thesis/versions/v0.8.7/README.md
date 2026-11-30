# Manuscript v0.8.7

Sequential bilingual manuscript revision after v0.8.6. The workspace release v0.1.11 is still an unpublished candidate; no tag or release has been created while issues #14 and #15 remain open.

This revision adds the frozen THESIS-006 factorial results: 576 cells, 300 fresh confirmation seeds (5100–5399), 172,800 paths, predeclared paired-seed contrasts, and a bytewise second-run check. It reports recovery-with-follow-up coverage with conditional outcomes and limits all conclusions to the zero-fee synthetic model. The approved research question is unchanged.

The path-level records, cell summaries, seed contrasts, manifests, protocol, and reproducibility check are preserved under `figures/data/thesis006_factorial/`. The analysis source and configuration are preserved under `experiments/cex_dex_mvp/`; the canonical command from the repository root is:

    python3 experiments/cex_dex_mvp/analyze_thesis006_factorial.py --stage confirmation

The pressure-ratio incremental-prediction evaluation, full anonymous clean-checkout artifact, synchronized market-event evidence, accessible evidence replay, and infrastructure checks remain open follow-up work. See `SNAPSHOT.md` for provenance and scope.

[Spanish](README.es.md)
