# Thesis manuscript

English is the primary edition. A Spanish translation is required for every manuscript
revision. Both editions share a manuscript revision and are built and published
together.

- English source: `main.tex` and `chapters/`
- Required Spanish translation: `es/main.tex` and `es/chapters/`
- English PDF: `main.pdf`
- Spanish PDF: `es/main.pdf`

## Research status — checked 2026-12-01

### Status at a glance

| Area | Current state |
| --- | --- |
| Thesis contribution | A bounded comparison inside a declared synthetic CEX/DEX model. It does not establish market behavior or provider decision-making. |
| Evidence | 13,500 paired main paths and 172,800 fresh-seed confirmation paths across 576 cells. The corrected zero-displacement analysis and two documented clean-archive reproductions of 50 deterministic artifacts are recorded; a third clean-archive audit run also passed on 2026-12-01. |
| Web laboratory | Local H1/H2 replays and selected H2 depth paths are available as illustrations. They are not independent estimates. |
| External validation | No synchronized market evaluation has been run. CEX data rights and a preregistered evaluation window remain unresolved. |
| Remaining review | Browser model 0.3.0 matches Python across 72 tracking configurations (1,512 states) and five fixed-sale cases. A separate model 0.4.0 port matches Python across 144 seeded paths (3,024 tick states), including role actions and conservation. Its sandbox component and bilingual labels now pass TypeScript checks; browser-level replay review, full H3 path replay, accessibility/deployment checks, and mobile performance remain open. |
| Release readiness | The checked-out manuscript/UI sources include unprepared edits in both scopes. They have not been archived as a new manuscript revision or UI checkpoint; version-summary and release-integrity checks still fail. |
| Tracking | Issue #14, issue #18, and PR #21 are open; issue #15 is closed after its stated review and reproducibility criteria passed. |

This status distinguishes completed synthetic evidence from open external-validation and product-quality work. “Reproducible” here refers to the named artifacts and protocols; it does not imply market validation.

The active English and Spanish sources still declare v0.8.12, but this worktree includes pending, unarchived changes to both manuscript editions and the v0.8.12 archive. The evidence summary below describes this corrected working copy, not an immutable, release-ready v0.8.12 package; the archive check currently fails. The model is a synthetic, zero-fee CEX/DEX system: the CEX provides an exogenous reference price, and the DEX is a two-asset constant-product pool. Rule-based agents follow a fixed update order; arbitrage capacity is finite per tick, and the scenario prescribes a one-time liquidity withdrawal. The contribution is a narrow, model-specific comparison of how bounded arbitrage capacity and a prescribed withdrawal affect tracking error and persistence after a sustained return to the tolerance band. It does not claim to study CEX/DEX interaction for the first time: related AMM and agent-based work already studies arbitrage, liquidity provision, and liquidity changes. The current literature comparison names Angeris et al.'s agent-based AMM analysis and Aoyagi and Ito's coexisting limit-order-book/AMM model to delimit the thesis's exogenous CEX reference and lack of an order book or endogenous venue choice. The model does not estimate a provider's withdrawal decision or establish market performance.

The main experiment comprises 13,500 paired paths over 20 ticks. Fresh-seed confirmation spans 576 cells and 172,800 paths; 206 cells have less than 95% recovery-with-follow-up coverage, so conditional departure rates are reported with coverage. These are paired simulation paths, not independent market observations.

Revision v0.8.8 added the held-out configured recovery-state pressure-ratio check; v0.8.9 added the 432-cell stochastic-flow / withdrawal-threshold sweep; v0.8.10 added a held-out check using realized event-level DEX displacement divided by remaining opposite-direction correction capacity. Revision v0.8.11 narrows the novelty framing through a focused comparison of mechanism, data, unit of analysis, frictions, intervention, and validation. Revision v0.8.12 applies the frozen zero-displacement rule and regenerates the event-level analysis: log-loss Δ +0.000585 (95% seed-cluster interval [-0.000241,+0.001347]); Brier Δ +0.000243 [+0.000072,+0.000417]. It finds no prespecified log-loss improvement; the ratio remains a model-conditional descriptor, not a validated predictor. Both editions use tick consistently and align terminology and reported values.

All results remain conditional on the synthetic model. The exploratory Question A re-execution reuses engineering seeds; the targeted 1,800-path check uses seeds 3000--3299 and tests one depth, fixed order sizes, one capacity rule and three shocks. Its prediction was formed after exploratory results, and those seed IDs also occur in hybrid-map selection at other settings. The observed 0/900 no-panic departures match Proposition 2 for that configuration; they are not a confidence-bound estimate or general validation. The frozen THESIS-006 factorial completed on fresh confirmation seeds (5100--5399; 172,800 paths). The configured-ratio prediction check uses 425 fitting cells/seeds and 151 held-out cells/300 new seeds. The v0.8.9 flow/withdrawal sweep uses 432 cells, 129,600 fresh confirmation paths and a bytewise rerun. The accepted v0.8.10 event-level ratio check uses 100 fitting seeds and 300 fresh confirmation seeds in the same disjoint 425/151 cell split; 38,646/45,300 confirmation paths were eligible; 33,683 of 74,672 eligible fitting and confirmation paths with zero displacement and positive capacity are encoded as R_realized = 0 and are not labeled as zero capacity, and the independent rerun reproduces all six numeric exports byte-for-byte. The first v0.8.10-r1 attempt is excluded after its final analysis provenance step failed; its 70400--70799 seeds are not used. The corrected anonymous reproduction bundle has two documented end-to-end runs from clean source archives; all 50 deterministic artifacts matched the accepted hashes and each other. A third audit run from a fresh `git archive` on 2026-12-01 also completed and matched all 50 pinned hashes. Deployable-input H3, synchronized market-event evaluation and rights, and remaining accessibility/provenance and infrastructure gates are still open.

The v0.8.1 pilot of three public DEX swaps is no longer presented as thesis evidence and its dataset citation has been removed from the active bibliography. The BibTeX source contains 87 records; the compiled bibliography contains 56 cited items (55 scholarly works and one repository record).

The local production build was checked in headless Chromium on 2026-12-01: valid tracking and depth scenario files round-tripped; imported outputs were recalculated; malformed, unsupported, out-of-range, and oversized files were rejected without changing active inputs; local-storage quota/security errors were reported; and the frozen findings and evidence sections remained unchanged. A separate production preview checked the synchronized H1 replay at tick 3 in English and Spanish, plus the H2 depth selector and all four stored paths: matched static/withdrawal pairs at depths 0.5 and 1.0. At depth 1, both selected paths return at tick 3, have equal maximum errors, and show no five-tick departure; stepping to tick 1 updates the event caption in both languages. At 390×844, the Spanish page has no horizontal overflow. These H2 paths are selected illustrations, not seed-level estimates. The bilingual Canvas 2D fallback now reports the tick, CEX and pool prices, error, reserves, and reserve product; local phone-width checks simulated an unavailable context and context loss/restoration in both languages without horizontal overflow. The deterministic model 0.3.0 matches Python across 72 tracking configurations (1,512 states) and five fixed-sale cases. A separate seeded model-0.4.0 port matches Python across 144 paths (3,024 tick states), including role actions, event order, wallet balances, metrics, and conservation. Its sandbox component and bilingual copy pass the current TypeScript check; browser-level replay review remains open. H3 full-path replay, deployed behavior, full accessibility review, and measured mobile performance remain open. The PinchTab clipboard API was unavailable.

The archived Monte Carlo outputs retain their historical identifiers and seed records. The approved questions remain in question-control.json. GitHub issue #14 remains open. Fresh held-out robustness and clean reruns for the named synthetic protocols are complete. Remaining work includes CEX data rights and a predeclared synchronized evaluation window, broader path-level evidence/replay, accessibility, and deployment review. Issue #15 is closed after the contribution and reproducibility criteria were recorded; issue #18 tracks forecast-time inputs and bounded stability.

## Author's active checkout and release state — checked 2026-12-01

The checked-out source labels are workspace/editorial UI `v0.1.12`, manuscript `v0.8.12`, and UI design-history checkpoint `v21`. `HEAD` is `0881a8d`; remote `main` is `24ae821`. The branch is two commits ahead and one behind `origin/main`, but both commits resolve to the same source tree. A three-dot merge-base comparison shows 2,956 files because the release contents arrived through separate histories; there is no net committed tree change from `main`. PR #19 merged the realized-flow correction and protocol pins to `main`. The local annotated `v0.1.12` tag points to the earlier commit `143df87`, so that tag does not contain the fix. GitHub refs checked on 2026-12-01 show a `v0.1.10` tag, no `v0.1.11`, `v0.1.12`, or `manuscript-v0.8.12` tag, and latest published GitHub Release `v0.1.8`. A local tag is not evidence of publication. Bilingual source snapshots exist from v0.8.5 through v0.8.12; the PDF archive indexes bilingual pairs from v0.8.8 through v0.8.12.

This worktree is not ready for a release patch. `release-state.json` is absent, so no
release is prepared. The known failing checks are:

- `pnpm version:check`: README summaries and the Spanish version tracker need syncing.
- `pnpm release:preparation:check --base origin/main`: the committed branch tree is
  identical to `origin/main`, so the base comparison reports no committed files; this
  mode does not include separate uncommitted worktree edits. The staged-file check runs
  in pre-commit and will require prepared scopes for those edits.
- `node scripts/check-manuscript-archive.mjs`: active thesis sources, the pinned
  `anonymous-v0.8.12` reproduction package, and CEX/DEX experiment sources differ from
  the v0.8.12 archive; tracked files inside that historical archive also have pending
  edits and must be restored before a new snapshot is prepared.
- `node scripts/check-ui-checkpoint.mjs`: live web source differs from checkpoint v21.
- `pnpm --filter @tesis/web typecheck`: now passes after the stochastic sandbox labels
  were added to both locales and its repeat-control label was declared. This is a type
  check only; it does not replace browser QA.

Both surfaces contain changes. Releasing all current changes requires both scopes, after
restoring the historical v0.8.12 archive, which must remain immutable. The manuscript
scope would create v0.8.13. If the current web changes are included, the optional UI
scope would create checkpoint v22 and advance the workspace/editorial version to v0.1.13.
For a one-surface release, the unselected surface must first match its current snapshot;
otherwise revert or split those changes into another release. A manuscript-only release
keeps the UI version at v0.1.12; a UI-only release keeps the manuscript revision at
v0.8.12. These are projected values, not prepared or published versions.

The required release procedure, including separate manuscript/UI scopes, local and CI
guards, matching tags, and the current central-enforcement status, is documented in the
[release process](../docs/release-process.md). The current worktree is not ready for a
release patch; its exact version and archive status are described above.

GitHub tracking was rechecked on 2026-12-01: [issue #14](https://github.com/edwardcalderon/Master-s-thesis/issues/14) remains open for empirical rights/validation and remaining browser/accessibility/infrastructure work; [issue #15](https://github.com/edwardcalderon/Master-s-thesis/issues/15) is closed after its stated academic and reproduction criteria passed; [issue #18](https://github.com/edwardcalderon/Master-s-thesis/issues/18) remains open for forecast-time state and bounded stability analysis; and [PR #21](https://github.com/edwardcalderon/Master-s-thesis/pull/21) remains open on a different head from this checkout. PR #21 remains open for this release-flow update. Its proposed changes add the scope-aware guard, independent manuscript/UI versions, and merged-default-branch tag check; `main` retains the previous flow until the PR is merged. The connected GitHub integration has push permission but not admin permission; its branch-protection API read returned 403, so required-check settings could not be confirmed. A repository admin must verify `main` protection and require the release-verification check before the flow can be treated as a blocking merge gate. Closing #15 does not close work tracked by #14 or #18.

## Research-question change control

The main research question and the H2/H3 evaluation subquestions are locked in both
language editions. Every manuscript render runs the guard, and a pull-request workflow
checks edits to the question sections. An unapproved wording change fails the check.

A question change requires explicit thesis-author or supervisor approval. Append a new
approved record to thesis/question-control.json with the approver, date, rationale and
provenance (for example, an approved feedback document, meeting record, or issue); then
update the marked question text in English and Spanish and the record's approved wording.
Do not overwrite prior approval records. Run the guard with:

```bash
pnpm thesis:questions:check
```

The guard compares the marked source text with the latest approval record and checks that
older records remain unchanged in pull requests. It validates the recorded provenance but
does not authenticate the person named as approver. To make consent a required gate, keep
question changes in pull requests and require reviewer approval through repository branch
protection.

## Build both PDFs

From this directory:

```bash
make pdf
```

The target first checks that both sources declare the required locales, matching
manuscript revision, workspace release version, and chapter order. It then compiles
both PDFs. CI publishes the pair as `master-thesis.pdf` and
`master-thesis.es.pdf`.

The PDF build also runs `python3 ../scripts/check-thesis-layout.py` after compilation.
This requires Poppler (`pdftotext`) and rejects a research question split across pages
or separated from its heading. It also checks that each abstract and its keywords remain
on one page and reports their rendered page share. The Pages workflow runs the same check before upload.

Both editions use the shared citation keys in `references.bib`; `make pdf` runs
BibTeX for each source tree before producing the final PDFs.

## Double-blind review copies

Generate only the current blind English or Spanish PDF:

```bash
pnpm thesis:pdf:en-blind
pnpm thesis:pdf:es-blind
```

To generate both blind copies without first compiling the named editions:

```bash
make -C thesis pdf-blind
```

To render both named editions and include both blind copies on demand:

```bash
make -C thesis pdf BLIND=1
# equivalent:
pnpm thesis:pdf:blind
```

The outputs are thesis/build/manuscript-en-double-blind.pdf and
thesis/build/manuscrito-es-doble-ciego.pdf. The build removes names, advisors, degree
program, institution and location from the covers; clears PDF author metadata; masks the
repository self-citation and repository-identifying run IDs, checksums and local paths;
then scans each extracted PDF for those markers and checks that the full research question
appears on one page with its heading. Both language editions retain the same research
question.

## Local similarity preflight

The first manuscript checker is refscan, run locally against PDFs of sources cited in
the thesis. Install the pinned tool once:

```bash
uv tool install --from git+https://github.com/rktreddy/refscan.git@1b4a59e42775521d5610399b1bd093597666fdc7 refscan
```

Prerequisites are `uv`, Python 3.10 or newer, Poppler's `pdftotext`, and BibTeX;
the paired thesis build also requires `pdflatex`. The base refscan install is enough
for exact passage matching. Semantic scanning needs an optional embedding backend and
is intentionally not installed or enabled. The pinned upstream revision is v0.25.0 at
commit `1b4a59e42775521d5610399b1bd093597666fdc7`; refscan is MIT-licensed.

Fetch available cited-source PDFs explicitly when needed, then run the local check:

```bash
pnpm thesis:similarity:fetch
pnpm thesis:similarity
```

Fetching contacts public bibliographic metadata and open-access resolvers and downloads
source PDFs they can lawfully resolve; it does not send the manuscript text. If a source
is unavailable, place an authorized PDF at
`thesis/literature/en/refs/<citation-key>.pdf` and
`thesis/literature/es/refs/<citation-key>.pdf`, or keep it listed as a coverage gap.
The reports show how many source PDFs were indexed, so a scan with missing sources is
not full-coverage clearance. `refscan doctor --no-network thesis` checks the local
environment without probing external services.

For sources the resolver cannot retrieve, the current Uniswap whitepaper and DYNA
article have public PDF URLs recorded in `references.bib`. To reproduce the current
four-PDF corpus from a clean checkout, download those authorized PDFs into the English
corpus and mirror them into the Spanish corpus:

```bash
mkdir -p thesis/literature/en/refs thesis/literature/es/refs
curl --fail --location --output thesis/literature/en/refs/adams2020uniswap.pdf https://blog.uniswap.org/whitepaper.pdf
curl --fail --location --output thesis/literature/en/refs/medina2009multimodelos.pdf https://www.redalyc.org/pdf/496/49612068014.pdf
cp thesis/literature/en/refs/adams2020uniswap.pdf thesis/literature/es/refs/
cp thesis/literature/en/refs/medina2009multimodelos.pdf thesis/literature/es/refs/
```

The IEEE article `roubal2010linearization` remains unresolved and the repository
citation has no paper PDF, so the scan still covers only four of the six bibliography
entries. Check `reference_tracking.md` for the current per-key coverage before
interpreting a report.

Run the labeled synthetic evaluation fixture with `pnpm thesis:similarity:eval`; its
cases and observed limits are documented in
[`../experiments/refscan_evaluation/README.md`](../experiments/refscan_evaluation/README.md).

Reports, downloaded PDFs, and extracted-text caches are written under the ignored
`thesis/literature/` directory. The checker compares only with that cited-source corpus;
it does not search a commercial web/student-paper index and does not provide the wider
proprietary comparison coverage associated with Scribbr or Turnitin. Treat matches as
review leads, not as a plagiarism verdict. Optional semantic checks remain disabled
until evaluated for both thesis languages. See the [refscan project documentation](https://github.com/rktreddy/refscan)
for upstream behavior and licensing.

## Translation maintenance

When changing a manuscript revision, update the English source first and translate the
same content into Spanish before publishing. Keep section order, equations, tables,
figures, citations, reported values, and limitations aligned. English labels embedded
in source figures must be translated or explicitly glossed in the Spanish edition.
Run `pnpm language:check` from the repository root, then build with
`make -C thesis pdf`.

The October 29 draft reported preliminary values from the absent
`experiments/cex_dex_preliminary/` source path. Revision v0.3.0 replaced them as active
evidence with traceable deterministic and stochastic MVP results; it preserves the
prior figures and estimates in `versions/v0.2.0/`, explicitly labeled unverified. The
new runs do not reproduce the old table. See the
[`../docs/mvp-plan.md`](../docs/mvp-plan.md) and the runner's
[`../experiments/cex_dex_mvp/README.md`](../experiments/cex_dex_mvp/README.md).

---

[Español](README.es.md)
