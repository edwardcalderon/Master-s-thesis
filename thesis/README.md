# Thesis manuscript

English is the primary edition. A Spanish translation is required for every manuscript
revision. Both editions share a manuscript revision and are built and published
together.

- English source: `main.tex` and `chapters/`
- Required Spanish translation: `es/main.tex` and `es/chapters/`
- English PDF: `main.pdf`
- Spanish PDF: `es/main.pdf`

## Current research and release state

The thesis is a bounded, synthetic study of price tracking in a constant-product DEX pool when the CEX price is an external reference. The main evaluation contains 13,500 simulated trajectories over 20 ticks. A separate frozen robustness factorial covers 576 cells and 172,800 fresh-seed confirmation trajectories. The primary contribution is the specified interaction of per-tick arbitrage capacity, a prescribed liquidity withdrawal, and post-recovery tracking persistence. These results describe the model; they do not establish live-market behavior, provider decisions, or operational performance.

The current manuscript revision is `v0.8.12`; the workspace/project version is `v0.1.12`. PR #19 merged the project source version into `main`, but the corresponding Git tag and GitHub release have not been published. The bilingual PDF archive index covers `v0.8.8` through `v0.8.12`. The editorial UI source checkpoint is `v22`; checkpoint numbers record interface history, not semantic releases. As of the current status review, issue #14 remains open and issue #15 is closed.

The current bilingual manuscript revision is v0.8.12. It retains the analytical propositions and bounded evaluation questions, reports the sufficient path-wise persistence condition, and pairs results with experiment inventories and evidence limits. Version v0.8.8 added the held-out configured recovery-state pressure-ratio check; v0.8.9 added the 432-cell stochastic-flow / withdrawal-threshold sweep; v0.8.10 added a second held-out check using realized event-level DEX displacement divided by remaining opposite-direction correction capacity. The v0.8.12 correction applies the frozen zero-displacement rule and regenerates that analysis: log-loss Δ +0.000585 (95% seed-cluster interval [-0.000241,+0.001347]); Brier Δ +0.000243 [+0.000072,+0.000417]. The result still shows no prespecified log-loss improvement. It remains a model-conditional descriptor, not a validated predictor. Revision v0.8.11 replaces the broad novelty framing with a focused bilingual comparison across mechanism, data, unit of analysis, frictions, intervention, and validation, and ranks the capacity-withdrawal evaluation as the primary contribution; it adds no new experiments or market evidence. Both language editions use tick consistently and align terminology and numeric evidence.

All results remain conditional on the synthetic model. The exploratory Question A re-execution reuses engineering seeds; the targeted 1,800-path check uses seeds 3000--3299 and tests one depth, fixed order sizes, one capacity rule and three shocks. Its prediction was formed after exploratory results, and those seed IDs also occur in hybrid-map selection at other settings. The observed 0/900 no-panic departures match Proposition 2 for that configuration; they are not a confidence-bound estimate or general validation. The frozen THESIS-006 factorial completed on fresh confirmation seeds (5100--5399; 172,800 paths). The configured-ratio prediction check uses 425 fitting cells/seeds and 151 held-out cells/300 new seeds. The v0.8.9 flow/withdrawal sweep uses 432 cells, 129,600 fresh confirmation paths and a bytewise rerun. The accepted v0.8.10 event-level ratio check uses 100 fitting seeds and 300 fresh confirmation seeds in the same disjoint 425/151 cell split; 38,646/45,300 confirmation paths were eligible; 33,683 zero-displacement cases with positive capacity are encoded as R_realized = 0, and the independent rerun reproduces all six numeric exports byte-for-byte. The first v0.8.10-r1 attempt is excluded after its final analysis provenance step failed; its 70400--70799 seeds are not used. The anonymous reproduction bundle passed an end-to-end run that verified all 50 pinned deterministic artifacts. Deployable-input H3, synchronized market-event evaluation and rights, and remaining accessibility/provenance and infrastructure gates are still open.

The v0.8.1 pilot of three public DEX swaps is no longer presented as thesis evidence and its dataset citation has been removed from the active bibliography. The BibTeX source contains 87 records; the compiled bibliography contains 56 cited items (55 scholarly works and one repository record).

The archived Monte Carlo outputs retain their historical identifiers and seed records. The workspace release version remains separate in the root VERSION file. Snapshots v0.8.5--v0.8.12 preserve sequential bilingual sources; v0.8.9 records the flow/withdrawal sweep, v0.8.10 adds the event-level prediction check, v0.8.11 records the contribution and literature comparison, and v0.8.12 corrects the zero-displacement feature encoding and reports the regenerated estimates. The approved questions remain in question-control.json. GitHub issue #14 remains open and issue #15 is closed. Project version v0.1.12 was merged by PR #19; its Git tag and GitHub release have not been published. The current editorial UI source checkpoint is v22.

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
