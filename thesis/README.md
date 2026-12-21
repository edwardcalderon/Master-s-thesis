# Thesis manuscript

English is the primary edition. A Spanish translation is required for every manuscript
revision. Both editions share a manuscript revision and are built and published
together.

- English source: `main.tex` and `chapters/`
- Required Spanish translation: `es/main.tex` and `es/chapters/`
- English PDF: `main.pdf`
- Spanish PDF: `es/main.pdf`

## Approved research framework

The title, research question, general objective and six specific objectives are those of the thesis proposal presented on 22 July 2026. They are the only approved wording, they cannot be changed by a manuscript edit, and the manuscript carries them unchanged in both editions. See [the approved research framework](../docs/approved-research-framework.md). The manuscript has eight chapters: introduction, complex systems and microworlds, state of the art, ODD specification, experimental design with verification and validation, results, discussion, and conclusions with limitations and future work. Technical annexes follow.

## Research status — checked 2026-12-17

### Status at a glance

| Area | Current state |
| --- | --- |
| Thesis contribution | A documented, reproducible agent-based microworld of a simplified hybrid CEX/DEX market, with a controlled analysis of how finite arbitrage capacity and liquidity withdrawal shape tracking and persistence. It does not establish market behavior or provider decision-making. |
| Evidence | 13,500 paired main paths and 172,800 fresh-seed confirmation paths across 576 cells. Four clean-archive runs of the anonymous package reproduce all 50 pinned artifacts, including a fresh run from the v0.8.13 archived bundle. |
| Web laboratory | Bilingual aggregate H1-H3 evidence and selected 3D/2D paths are available; selected paths are illustrations, not independent estimates. A targeted deployed skip-link check passed on the earlier v29 deployment; the current published UI is v0.1.22/checkpoint v33. Full assistive-technology and physical-device performance reviews remain open. |
| App MVP | PR #20's Expo/PocketBase code is merged on `main`. A read-only Azure recheck on 2026-12-02 found the optional Linux F1 App Service running with HTTPS-only enabled, but no Compute VM. The target single-VM deployment and live OTP/feed, network-boundary, backup, and device checks remain open under #44. |
| External validation | No synchronized market evaluation has been run. CEX data rights and a preregistered evaluation window remain unresolved; DATA-001 is paused and no market data were collected or analyzed. |
| Remaining review | Browser model 0.3.0 matches Python across 72 tracking configurations (1,512 states) and five fixed-sale cases. A separate model 0.4.0 port matches Python across 144 seeded paths (3,024 tick states), including role actions and conservation. The author selected forecast targets A and B for separate evaluation, but advisor review of both targets and the representative-agent/ODD assumptions remains unrecorded; no new protocol or run is approved. Targeted deployed responsive, route, localization, and reduced-motion checks now pass; the full assistive-technology review and physical-device performance measurement remain open. H3 remains aggregate because the source artifacts do not support a faithful event-level trace. |
| Release readiness | Published tags: manuscript v0.8.14 (`manuscript-v0.8.14`) and UI v0.1.22/checkpoint v33 (`v0.1.22`, PR #33). Manuscript v0.8.17 is a prepared, unpublished candidate: it has no merge and no tag, and v0.8.15 and v0.8.16 never existed as snapshots or tags. |
| Editorial review | The [2026-12-13 editorial review](editorial-reviews/2026-12-13.md) records first-use definitions, notation and result-graphic additions made without new simulations. It also lists five proposed objective rewordings that are pending author approval and not adopted; the approved wording stays locked in [research-control.json](research-control.json). |
| Tracking | Issue [#44](https://github.com/edwardcalderon/Master-s-thesis/issues/44) is the single consolidated tracker for remaining work; it supersedes #14, #23, #39 and #42, which are closed and kept as the audit record. Issue #15 is closed after its v0.8.13 manuscript/reproduction audit. Issues #16, #18, and #22 are closed duplicate trackers; #17 and PRs #20, #21, #24, and #26–#30 are complete. |

This status distinguishes completed synthetic evidence from open external-validation and product-quality work. “Reproducible” here refers to the named artifacts and protocols; it does not imply market validation.

The active English and Spanish sources declare v0.8.17, a prepared candidate that has not been merged or tagged; the published manuscript remains v0.8.14. The v0.8.14 snapshot and PDFs are unchanged, and v0.8.17 is archived under [versions/v0.8.17/](versions/v0.8.17/) with its bilingual sources and named PDFs. The candidate carries the 2026-12-13 editorial review: explanatory definitions, result graphics regenerated from existing archived CSVs, compact D and C price superscripts, and spelled-out DEX and CEX in the notation summary. It adds no new simulation evidence, market data or forecast protocol. The manuscript revision history is in [CHANGELOG.md](CHANGELOG.md) (Spanish: [CHANGELOG.es.md](CHANGELOG.es.md)). The model is a synthetic, zero-fee CEX/DEX system: the CEX provides an exogenous reference price, and the DEX is a two-asset constant-product pool. Rule-based agents follow a fixed update order; arbitrage capacity is finite per tick, and the scenario prescribes a one-time liquidity withdrawal. The contribution is a narrow, model-specific comparison of how bounded arbitrage capacity and a prescribed withdrawal affect tracking error and persistence after a sustained return to the tolerance band. It does not claim to study CEX/DEX interaction for the first time: related AMM and agent-based work already studies arbitrage, liquidity provision, and liquidity changes. The current literature comparison names Angeris et al.'s agent-based AMM analysis and Aoyagi and Ito's coexisting limit-order-book/AMM model to delimit the thesis's exogenous CEX reference and lack of an order book or endogenous venue choice. The model does not estimate a provider's withdrawal decision or establish market performance.

The main experiment comprises 13,500 paired paths over 20 ticks. Fresh-seed confirmation spans 576 cells and 172,800 paths; 206 cells have less than 95% recovery-with-follow-up coverage, so conditional departure rates are reported with coverage. These are paired simulation paths, not independent market observations.

Revision v0.8.8 added the held-out configured recovery-state pressure-ratio check; v0.8.9 added the 432-cell stochastic-flow / withdrawal-threshold sweep; v0.8.10 added a held-out check using realized event-level DEX displacement divided by remaining opposite-direction correction capacity. Revision v0.8.11 narrows the novelty framing through a focused comparison of mechanism, data, unit of analysis, frictions, intervention, and validation. Revision v0.8.12 applies the frozen zero-displacement rule and regenerates the event-level analysis: log-loss Δ +0.000585 (95% seed-cluster interval [-0.000241,+0.001347]); Brier Δ +0.000243 [+0.000072,+0.000417]. It finds no prespecified log-loss improvement; the ratio remains a model-conditional descriptor, not a validated predictor. Both editions use tick consistently and align terminology and reported values.

All results remain conditional on the synthetic model. The exploratory withdrawal re-execution reuses engineering seeds; the targeted 1,800-path check uses seeds 3000--3299 and tests one depth, fixed order sizes, one capacity rule and three shocks. Its prediction was formed after exploratory results, and those seed IDs also occur in hybrid-map selection at other settings. The observed 0/900 no-panic departures match Proposition 2 for that configuration; they are not a confidence-bound estimate or general validation. The frozen THESIS-006 factorial completed on fresh confirmation seeds (5100--5399; 172,800 paths). The configured-ratio prediction check uses 425 fitting cells/seeds and 151 held-out cells/300 new seeds. The v0.8.9 flow/withdrawal sweep uses 432 cells, 129,600 fresh confirmation paths and a bytewise rerun. The accepted v0.8.10 event-level ratio check uses 100 fitting seeds and 300 fresh confirmation seeds in the same disjoint 425/151 cell split; 38,646/45,300 confirmation paths were eligible; 33,683 of 74,672 eligible fitting and confirmation paths with zero displacement and positive capacity are encoded as R_realized = 0 and are not labeled as zero capacity, and the independent rerun reproduces all six numeric exports byte-for-byte. The first v0.8.10-r1 attempt is excluded after its final analysis provenance step failed; its 70400--70799 seeds are not used. The corrected anonymous reproduction bundle has four end-to-end runs from clean source archives; all 50 deterministic artifacts matched the accepted hashes and each other. The fourth audit run started from the v0.8.13 archived bundle on 2026-12-01 and matched all 50 pinned hashes. Deployable-input H3, synchronized market-event evaluation and rights, and remaining accessibility/provenance and infrastructure gates are still open.

The v0.8.1 pilot of three public DEX swaps is no longer presented as thesis evidence and its dataset citation has been removed from the active bibliography. The BibTeX source contains 87 records; the compiled bibliography contains 56 cited items (55 scholarly works and one repository record).

The local production build was checked in headless Chromium on 2026-12-01: valid tracking and depth scenario files round-tripped; imported outputs were recalculated; malformed, unsupported, out-of-range, and oversized files were rejected without changing active inputs; local-storage quota/security errors were reported; and the frozen findings and evidence sections remained unchanged. A separate production preview checked the synchronized H1 replay at tick 3 in English and Spanish, plus the H2 depth selector and all four stored paths: matched static/withdrawal pairs at depths 0.5 and 1.0. At depth 1, both selected paths return at tick 3, have equal maximum errors, and show no five-tick departure; stepping to tick 1 updates the event caption in both languages. At 390×844, the Spanish page has no horizontal overflow. These H2 paths are selected illustrations, not seed-level estimates. The bilingual Canvas 2D fallback now reports the tick, CEX and pool prices, error, reserves, and reserve product; local phone-width checks simulated an unavailable context and context loss/restoration in both languages without horizontal overflow. The deterministic model 0.3.0 matches Python across 72 tracking configurations (1,512 states) and five fixed-sale cases. A separate seeded model-0.4.0 port matches Python across 144 paths (3,024 tick states), including role actions, event order, wallet balances, metrics, and conservation. Its sandbox component and bilingual copy pass the current TypeScript check; browser-level replay review remains open. H3 remains an aggregate comparison because the source artifacts do not support a faithful event-level trace; deployed behavior, full accessibility review, and measured mobile performance remain open. The PinchTab clipboard API was unavailable.

The archived Monte Carlo outputs retain their historical identifiers and seed records. The approved questions remain in question-control.json. Fresh held-out robustness and clean reruns for the named synthetic protocols are complete. Remaining research, App deployment, browser accessibility/performance, and repository-governance work is tracked in [issue #44](https://github.com/edwardcalderon/Master-s-thesis/issues/44), which supersedes #14 and #23 (closed, kept as the audit record). Issues #16, #18, and #22 are closed duplicate trackers, with their remaining work preserved in #44. The v0.8.13 audit in #15 is complete and closed; issue #17 is complete.

## Default branch and release status — checked 2026-12-17

Published manuscript: `manuscript-v0.8.14` with its paired PDF archive. Published UI:
`v0.1.22`/checkpoint v33, released from PR #33 at
`ca672f4358bab0ac6e6d38d40e062ae5d93807ae`. Manuscript v0.8.17 is prepared in the working
tree and is not published until its pull request is merged and `manuscript-v0.8.17` is
tagged on the merged commit. The GitHub API reports `main` as unprotected with no
rulesets, so the release-verification check is not yet enforced as a merge gate. Record
release dates in changelog metadata, not in version identifiers or PDF filenames.

Issue [#44](https://github.com/edwardcalderon/Master-s-thesis/issues/44) is the single consolidated tracker; #14 and #23 are closed and kept as the audit record. The v0.8.13 manuscript audit in #15 is complete and the issue remains closed; v0.8.14 is a subsequent abstract clarification. Issues #16, #18, and #22 are closed duplicate trackers; issue #17 and PRs #20, #21, #24, and #26 are complete. DATA-001 remains paused with no market-data collection or analysis. The author selected both THESIS-006 forecast targets, but advisor review of the targets and representative-agent/ODD assumptions is not documented and the protocol remains unfrozen. The targeted deployed responsive, route, localization, reduced-motion, and control-name checks pass. The full assistive-technology review, physical-device mobile-performance measurement, and optional App operations remain open in #44.

## Research-question change control

The research question is locked in both language editions, and the title, general
objective and OE1–OE6 are locked in `research-control.json`. Every manuscript render
runs the guard, and a pull-request workflow checks edits to the protected sections. An
unapproved wording change fails the check.

A change requires written authorization from the directors, the advisory committee or
the Faculty, then the repository approval procedure in
[research change control](../docs/research-change-control.md). Append a new approved
record to thesis/question-control.json and thesis/research-control.json with the
approver, date, rationale and provenance; then update the marked text in English and
Spanish and the record's approved wording. Do not overwrite prior approval records. Run
the guard with:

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
