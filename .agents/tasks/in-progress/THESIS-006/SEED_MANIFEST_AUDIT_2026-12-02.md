# THESIS-006 seed and manifest inventory — 2026-12-02

**Status:** First-pass audit of checked-in synthetic CEX/DEX configurations and
manifests, supplemented by a snapshot of generated outputs in the current local
workspace. It does not allocate seeds or establish a new held-out split. No simulation
outcomes were inspected for this inventory.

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
- Actual `seed` values were read from the generated CSV outputs in the current local
  `experiments/cex_dex_mvp/output/` tree. `seed_index` columns were not treated as
  random seed IDs. These run-output CSVs are not tracked in Git, so their inventory is
  a workspace snapshot rather than a reproducible artifact in the repository.
- The frozen protocol text and explicit exclusion records were read for the distinction
  between accepted runs, smoke checks, and failed/provisional attempts.
- Repeated/archive copies of a manifest were consolidated by normalized range; they
  were not counted as new independent runs.

Key records include `confirm_config.json`, `engineering_config.json`,
`capacity_ratio_confirmation_config.json`, `hybrid_config.json`,
`thesis006_factorial_config.json`, the accepted THESIS-006 run manifests, the r1/r2/r3
flow/withdrawal protocols and manifests, the r1 realized-flow exclusion record, and the
r2 realized-flow manifest/reproducibility record.

## Operating-condition exposure found in checked-in designs

These are levels already configured or represented in prior study designs and output
copies. Their presence does not mean every level has accepted confirmatory evidence;
it does mean they cannot be called globally unseen without a finer cell/output audit.

| Factor | Previously configured levels or regimes | Source examples |
| --- | --- | --- |
| Initial depth scale | 0.5, 1.0, 2.0 | `confirm_config.json`, THESIS-006 and flow/withdrawal protocols, Hybrid config |
| CEX log shock | -0.20, -0.10, -0.05, -0.025, -0.015, +0.05, +0.10, +0.20 | `confirm_config.json`, `hybrid_config.json`, `thesis006_factorial_config.json`, flow/withdrawal config, `sweep.json` |
| Arbitrage capacity fraction | 0, 0.005, 0.01, 0.03, 0.10 | `config.json`, `confirm_config.json`, capacity-ratio configs, `sweep.json` |
| Capacity basis | Current reserves; initial reserves | THESIS-006 factorial and capacity-ratio protocols |
| No-arbitrage band | 0, 0.003, 0.01 log-price units | `sweep.json`, THESIS-006 factorial; baseline is 0.003 |
| Execution delay | 0, 1, 2 ticks | `sweep.json`; main model uses zero delay |
| Order scaling | Fixed absolute; reserve proportional | THESIS-006 factorial |
| Noise activity probability | 0.35, 0.70, 1.00; baseline 0.70 | Flow/withdrawal sensitivity r3 and `abm_config.json` |
| Noise order size | 0.004 of depth-1 initial reserve in flow/withdrawal r3; other baseline configurations also exist | Flow/withdrawal sensitivity r3 |
| Panic policy | Enabled; disabled | THESIS-006 factorial and flow/withdrawal r3 |
| LP withdrawal policy | Static; one-time trigger at 0.01, 0.02, 0.04; exploratory E3 sweep also declares 0.08 | Flow/withdrawal r3 and `sweep.json` |
| Reserves remaining after withdrawal | 0.55 in flow/withdrawal r3; exploratory sweeps declare 0.25, 0.40, 0.45, 0.55, 0.70, 0.75, 0.85, and 1.0 | Flow/withdrawal r3 and `sweep.json` |

The Hybrid comparison separately used depth 1.0 and shocks -0.10/+0.10 for selection,
then depths 0.5/2.0 and shocks -0.20/-0.05/+0.05/+0.20 for confirmation. Those regimes
are already exposed in the prior H3 results. The THESIS-006 factorial and pressure-ratio
studies used the same eight-factor grid at depths 0.5/1/2, shocks -0.015/-0.025/-0.10,
capacities 0.005/0.03, capacity basis current/initial, fixed/proportional order scaling,
panic on/off, LP static/adaptive, and bands 0.003/0.01. Pressure studies split that grid
into 425 fitting and 151 confirmation cells, but the parent THESIS-006 study had already
evaluated all 576 cells. Therefore the pressure-study cell holdout is not an unexamined
operating-condition holdout across the project.

## Limits and required completion before allocation

This audit covers the checked-in `experiments/cex_dex_mvp/` configs, manifests, and
associated protocol/exclusion records, plus the current local generated-output snapshot.
It does not yet prove that every historical working copy, temporary output, notebook,
or external archive has been reconciled; nor
does it identify operating-condition cells that are genuinely unexamined across all
prior analyses. It is therefore a first-pass inventory, not the final allocation audit.
The known factor levels above also show why a new evaluation must predeclare target-
specific cell exclusions and cannot claim novel shock/depth generalization merely from
holding out cells within a previously studied grid.

Before selecting any new range or calling an evaluation held out:

1. Reconcile remaining repository history and any retained external run copies against
   this table; include seed IDs from actual artifacts, not only protocol declarations.
2. Audit shock, depth, band, capacity, withdrawal, panic, and order-scaling levels and
   cells that were previously inspected. Seed disjointness alone is not operating-
   condition holdout.
3. Have the advisor review the candidate split and approve it before the protocol is
   frozen. Record the exact seed IDs, cell IDs, hashes, and exclusions in a pre-run
   manifest.

No range was selected. No simulation or forecast outcome was inspected for this audit;
this inventory makes no stability claim.

## Local output seed-column recheck — 2026-12-02

A second read-only scan covered the current local generated output tree. It enumerated
181 CSV/CSV.GZ files; 73 contained a numeric `seed` column. Those columns contained
3,900 distinct seed IDs, from 0 through 84,399, with no nonnumeric values and no IDs
outside the ranges listed above. The unique IDs split as follows: 1,900 in 0–5,399;
1,200 in 70,000–71,199; and 800 in 83,000–84,399. The declared exclusion ranges
60,000–60,399 and 80,000–80,399 contributed no seed IDs to these current CSV exports.

The scan used the `seed` field only; it did not inspect or summarize metrics, trajectory
outcomes, or confirmation results. None of the 181 output CSV candidates is tracked in
Git, so this evidence describes the current workspace snapshot and cannot establish
completeness across other workspaces, temporary directories, repository history, or
external archives. It also does not identify genuinely unexamined factor cells. The
inventory remains first-pass; no seed range or cell split is selected, and advisor
review remains required before any protocol freeze or run.

## Tracked synthetic artifact recheck — 2026-12-02

The current Git tree contains 67 distinct synthetic CSV content blobs across the active
experiment outputs and retained thesis-version snapshots, after deduplication by Git
blob ID and exclusion of empirical-pilot paths. Twenty-one blobs contain a numeric
`seed` column. Reading only those columns yielded 1,396,756 seed entries and 2,500
unique IDs. Every tracked-artifact ID was already present in the local-output inventory,
so the combined current-tree/workspace union remains 3,900 unique IDs and adds no IDs
outside the documented ranges.

A scan of CSV blobs reachable from local Git refs found 68 unique synthetic artifacts in
the same path scope; 67 match blobs in the current tree. The single history-only blob is
`thesis/versions/v0.8.12/experiments/cex_dex_mvp/fixtures/h2_review_engineering_metrics.csv.gz`.
It is 9,061 bytes and lacks the gzip signature despite its extension, so it was left
unparsed; its seed IDs are unknown. The 3,900-ID union therefore covers the readable
current outputs and tracked artifacts only, not this opaque blob. Repeated version
snapshots were deduplicated by content; their repetitions are not independent samples.
No result columns were inspected. This initial scan did not cover other local refs or
external archives; factor-cell exposure and advisor review remain unresolved. The
subsequent all-local-ref rescan and corrected current-blob identification are recorded
below.

### Same-path blob clarification — 2026-12-02

The current `main` tree contains a different blob at that fixture path:
`ca0d9568c7581c04a5ed30543bde12e954264c67` (609,646 bytes). It is a valid gzip CSV with
40,500 rows; reading only its `seed` field yields 300 IDs, 2,000–2,299. Each of the five
matching local engineering-output copies contains the same 300 IDs. These are already
within the declared used range and add no seed IDs to the 3,900-ID local-output union.
The two checked-in preliminary CSV artifacts were checked at the header only and have no
`seed` field.

The 9,061-byte history-only blob (`d9d879e8185b96eabee19a4b3baf34af945a1490`) is a
separate object at the same historical path, not the current fixture. It does not decode
as gzip, zlib, bzip2, or xz, and it is not parseable as a UTF-8 CSV. Its seed IDs remain
unknown and are not included in the 3,900-ID count. No metrics or outcome columns were
read from either fixture version. The all-local-ref inventory remains 68 unique
synthetic CSV blobs (67 current-tree blobs plus this one opaque historical blob), with
21 readable seed-bearing blobs, 1,396,756 seed entries, and 2,500 distinct readable
seed IDs; every readable tracked ID is present in the local output snapshot. External
archives remain unaudited. The current workspace has 1,400 additional distinct seed IDs
not represented in those reachable tracked CSV blobs; these remain local-only evidence.

### Workspace-only seed-range reconciliation — 2026-12-02

A seed-field-only set comparison between all readable CSVs in reachable local Git refs
and the 73 seed-bearing local output files identifies the 1,400 workspace-only IDs as
exactly `0–299`, `1,000–1,299`, `4,000–4,299`, `5,000–5,099`, and `83,000–83,399`.
All five ranges are already classified in the disposition table as used, excluded, or a
failed/provisional attempt. No local-only ID is an unassigned candidate range. The 2,500
readable tracked IDs are all present in the 3,900-ID local snapshot. The opaque 9,061-byte
historical blob remains outside this set comparison because its seed field cannot be
read. Two retained `/tmp` reproduction copies have since been checked below; other
external archives and previously inspected operating-condition cells remain
unreconciled. No new seed allocation is authorized.

### Retained v0.8.13 reproduction copies — 2026-12-02

Two retained clean-archive reproduction output trees under `/tmp` were checked:
`/tmp/manuscript-v0813-tag-audit-wc036xav/reproduction-output/` and
`/tmp/thesis-v0.8.13-repro.fkscam/reproduction-output/`. Each contains 59 CSV/CSV.GZ
files, of which 19 expose a numeric `seed` column. Each copy contains the same 2,800
distinct IDs: 1,000–1,299; 2,000–2,299; 3,000–3,299; 4,000–4,299; 5,000–5,399;
70,000–70,399; 70,800–71,199; and 84,000–84,399. Both ID sets are subsets of the
3,900-ID current workspace output set and add no new IDs; 1,100 IDs from the workspace
snapshot are absent from each reproduction copy. No parse errors occurred.

This closes the seed-ID comparison for these two retained `/tmp` copies only. It does
not establish that all external archives or other workspaces have been reconciled, nor
does it resolve prior factor-cell exposure. The scan extracted seed values and did not
inspect outcome or metric fields. No seed allocation, protocol freeze, or simulation
was performed.

### Additional retained issue #15 reproduction tree — 2026-12-02

A third retained output tree at `/tmp/issue15-reproduction-output-8b7b561/` was checked
using only CSV seed columns. It contains 59 CSV/CSV.GZ files; 19 expose numeric `seed`
fields. The scan found 2,800 distinct IDs, with no parse errors, matching exactly the
two previously checked reproduction copies: 1,000–1,299; 2,000–2,299; 3,000–3,299;
4,000–4,299; 5,000–5,399; 70,000–70,399; 70,800–71,199; and 84,000–84,399. It adds
no IDs to the 3,900-ID workspace inventory. No metrics or outcomes were inspected.
This accounts for the three retained local `/tmp` copies found in this audit; external
archives, other workspaces, the opaque historical blob, and factor-cell exposure remain
unresolved. No seed allocation, protocol freeze, or simulation was performed.
