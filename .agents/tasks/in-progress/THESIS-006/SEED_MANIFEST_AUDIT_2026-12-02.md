# THESIS-006 seed and manifest inventory — 2026-12-02

**Status:** First-pass audit of the checked-in synthetic CEX/DEX experiment tree. It
does not allocate seeds or establish a new held-out split. No simulation outcomes were
opened for this inventory.

## Declared ranges and disposition

Ranges below are inclusive; half-open configuration ranges were normalized for
readability. The same range can appear in several configs, run copies, and repeated
exports. Those appearances are one seed allocation, not independent evidence.

| Seeds | Use recorded in source/config/manifests | Disposition for a new THESIS-006 run |
| --- | --- | --- |
| 0–299 | Baseline exploration; repeated in ABM/revision outputs | Used; exclude |
| 1,000–1,299 | Baseline/H1 confirmation and revision outputs | Used; exclude |
| 2,000–2,299 | Engineering/H2 revision checks | Used; exclude |
| 3,000–3,299 | H2 capacity-ratio confirmation and Hybrid selection | Reused across analyses; exclude |
| 4,000–4,299 | Hybrid confirmation | Used; exclude |
| 5,000–5,099 | THESIS-006 factorial development/implementation stage | Used; exclude |
| 5,100–5,399 | THESIS-006 factorial confirmation | Used; exclude |
| 60,000–60,399 | Superseded pressure-ratio draft; seed 60,100 used for a smoke check | Exclude the entire provisional range |
| 70,000–70,099 | Pressure-ratio model fitting | Used; exclude |
| 70,100–70,399 | Pressure-ratio confirmation | Used; exclude |
| 70,400–70,499 | Realized-flow pressure r1 fitting; simulation/score exports ran before provenance failure | Excluded attempt; do not reuse |
| 70,500–70,799 | Realized-flow pressure r1 confirmation; same failed attempt | Excluded attempt; do not reuse |
| 70,800–70,899 | Realized-flow pressure r2 fitting | Used; exclude |
| 70,900–71,199 | Realized-flow pressure r2 confirmation and byte-identical repeat | Used; repeat is not a fresh seed sample |
| 80,000–80,399 | Flow/withdrawal r1 attempt; stopped after memory limit | Provisional range touched; exclude |
| 83,000–83,099 | Flow/withdrawal r2 development | Simulation completed; export failed; exclude |
| 83,100–83,399 | Flow/withdrawal r2 confirmation | Simulation completed; export failed; exclude |
| 84,000–84,099 | Flow/withdrawal r3 development | Used; exclude |
| 84,100–84,399 | Flow/withdrawal r3 confirmation and byte-identical repeat | Used; exclude; seed 84,100 also appears in a selected illustrative replay |
| 999,999 | One-path implementation diagnostic, explicitly excluded by r3 protocol | Used; exclude |

The current main studies therefore occupy or exclude ranges through 84,399, with an
additional one-off diagnostic at 999,999. This is not a recommendation to choose the
next contiguous range: that choice requires the completeness checks below and advisor
review.

## Evidence inspected

- Top-level JSON configurations under `experiments/cex_dex_mvp/` and every JSON run
  manifest/config under its `output/` tree were scanned for seed assignments,
  development/selection/confirmation ranges, and forbidden ranges.
- Seed-keyed CSV files under the same experiment tree were inspected for actual `seed`
  values. `seed_index` columns were not treated as random seed IDs.
- The frozen protocol text and explicit exclusion records were read for the distinction
  between accepted runs, smoke checks, and failed/provisional attempts.
- Repeated/archive copies of a manifest were consolidated by normalized range; they
  were not counted as new independent runs.

Key records include `confirm_config.json`, `engineering_config.json`,
`capacity_ratio_confirmation_config.json`, `hybrid_config.json`,
`thesis006_factorial_config.json`, the accepted THESIS-006 run manifests, the r1/r2/r3
flow/withdrawal protocols and manifests, the r1 realized-flow exclusion record, and the
r2 realized-flow manifest/reproducibility record.

## Limits and required completion before allocation

This audit covers the checked-in `experiments/cex_dex_mvp/` configs, manifests, seed CSVs,
and associated protocol/exclusion records. It does not yet prove that every historical
working copy, temporary output, notebook, or external archive has been reconciled; nor
does it identify operating-condition cells that are genuinely unexamined across all
prior analyses. It is therefore a first-pass inventory, not the final allocation audit.

Before selecting any new range or calling an evaluation held out:

1. Reconcile remaining repository history and any retained external run copies against
   this table; include seed IDs from actual artifacts, not only protocol declarations.
2. Audit shock, depth, band, capacity, withdrawal, panic, and order-scaling levels and
   cells that were previously inspected. Seed disjointness alone is not operating-
   condition holdout.
3. Have the advisor review the candidate split and approve it before the protocol is
   frozen. Record the exact seed IDs, cell IDs, hashes, and exclusions in a pre-run
   manifest.

No range was selected. No result or confirmation outcome was inspected for this audit.
