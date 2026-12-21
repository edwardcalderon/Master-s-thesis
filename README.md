# Master Thesis Lab

**Agent-Based Simulation Microworld for Analyzing Emergent Liquidity, Arbitrage, and Risk Dynamics in Hybrid CEX/DEX Crypto Markets.** An open, reproducible research workspace: the bilingual thesis manuscript, the simulator and evidence behind it, a public research site, notebooks, and the release tooling that keeps all of them in step.

English is the primary language of the project, site, and documentation; every manuscript revision ships with a required Spanish edition. [Leer este resumen en español](README.es.md) · [Public site](https://edwardcalderon.github.io/Master-s-thesis/) · [Thesis status and evidence](thesis/README.md)

## The thesis in brief

**Scope.** The thesis designs, implements and analyzes an agent-based simulation microworld of a simplified hybrid CEX/DEX crypto market. The CEX is an exogenous reference price; the DEX is a two-asset constant-product automated market maker; agents with simple decision rules trade, arbitrage and provide liquidity. The approved framework (title, question, general objective and six specific objectives from the proposal presented on 22 July 2026) is documented in [docs/approved-research-framework.md](docs/approved-research-framework.md) and cannot be changed by a repository edit. The executed experiments analyze *tracking error*, the log difference between pool price and reference, after a negative shock to the reference.

**Everything is simulated.** The evidence comes from a fee-free synthetic agent-based model, not from market data. The main experiment has 13,500 paired paths of 20 ticks (300 paired seeds across five model conditions, three pool depths and three negative shocks). A separate fresh-seed design adds 576 cells and 172,800 confirmation paths. These are paired simulation paths, not independent market observations.

**Research question** (the approved wording is locked in both editions; the Spanish text controls):

> What emergent patterns of liquidity, arbitrage, volatility and risk can be generated in a computational microworld of a hybrid CEX/DEX crypto market when heterogeneous agents interact through simple decision rules?

The general objective and OE1–OE6 are listed in the [approved research framework](docs/approved-research-framework.md). The analytical propositions and the withdrawal and reduced-map analyses below are supporting results inside that framework.

**Findings so far, with their limits.**

| Finding | Where it holds |
| --- | --- |
| An isolated, fee-free pool with arbitrage input capped at a fraction *c* of reserves corrects at most 2 log(1 + *c*) of log-price error per tick. Mean integrated error beyond the band is 2.363 ln·tick without arbitrage and 0.100 ln·tick with high-capacity arbitrage. | Analytical bound plus the main experiment. |
| With capacity fixed as a fraction of initial reserves and panic selling disabled, 0 of 900 paths departed again after sustained return. With capacity linked to post-withdrawal reserves, 99.2–100% of recovered paths with follow-up departed later. | Targeted checks of the specified event order; the zero count is not a stochastic confidence bound. |
| Capacity 0.03 versus 0.005 lowers integrated excess error by 0.450 ln·tick (95% paired-seed interval [−0.475, −0.424]); its effect on later departures varies by 11.5 percentage points across withdrawal rules. | Broad factorial; recovery-with-follow-up coverage is below 95% in 206 cells, so conditional rates are reported with denominators. |
| The two-state map beats persistence in some conditions but not scalar AR(1). The band-aware map's small gain depends on the realized future CEX path. | Held-out simulator runs; not a real-time forecast. |
| Neither the configured pressure ratio nor a realized event-level displacement ratio improved held-out log-loss. | Two fresh-seed checks (38,646 eligible paths in the corrected one); Brier score favoured the raw-input baseline. |

**What the thesis does not claim.** It does not establish market behaviour, real-time predictability, or any liquidity provider's withdrawal decision. No synchronized CEX/DEX market evaluation has been run; CEX data rights and an evaluation window are unresolved, and that work (DATA-001) is paused.

### Manuscript map

| Chapter | Content |
| --- | --- |
| Abstract and notation | Bilingual abstract, keywords and the symbol/notation summary. |
| 1 Introduction and problem formulation | Context, the approved question, general objective and OE1–OE6, scope and exclusions. |
| 2 Complex systems, microworlds and agent-based computational economics | Emergence, microworlds as a method, artificial markets, stylized facts, how to describe and judge an agent-based model. |
| 3 State of the art | Artificial crypto markets, AMMs, arbitrage and liquidity provision, forced sales, and the minimal mechanisms of a hybrid market. |
| 4 ODD specification | The microworld described with the ODD protocol, including the two analytical propositions. |
| 5 Experimental design, verification and validation | Scenarios E0–E3, factors and seeds, metrics, Monte Carlo and sensitivity analysis, pattern validation. |
| 6 Results | Experiment outcomes with denominators, intervals and coverage. |
| 7 Discussion | Interpretation against the objectives, and limits. |
| 8 Conclusions, limitations and future work | Conclusions, what the executed experiments do not cover, and directions for future work. |
| Annexes | Execution contract, verification checks, literature protocol and sensitivity details. |

The full per-chapter status lives in [thesis/README.md](thesis/README.md); every revision is archived under [thesis/versions/](thesis/versions/) with its sources and bilingual PDFs ([PDF archive](thesis/versions/PDF_ARCHIVE.md)).

## Reproduce the evidence

- **Simulator and protocols:** [experiments/cex_dex_mvp/](experiments/cex_dex_mvp/README.md) holds the deterministic CEX/DEX model, frozen protocols and a Lean AMM verification project. `pnpm experiment:mvp:check` and `pnpm experiment:mvp:test` check its invariants.
- **Anonymous reproduction package:** [thesis/reproducibility/anonymous-v0.8.12/](thesis/reproducibility/anonymous-v0.8.12/README.md) reruns the accepted synthetic evaluation from pinned code and protocols with Python 3.10+ and R 4+, and no network or market data (`python3 reproduce.py --output <empty-dir>`). Clean-archive reruns reproduce all 50 pinned deterministic artifacts.
- **Browser laboratory:** the public site replays the findings and a live microworld in the browser; `pnpm playground:parity:check` checks the browser model against the Python simulator.
- **Notebooks:** [notebooks/](notebooks/README.md) walks through the project, the evidence and the thesis lab (Spanish companions in `notebooks/es/`).

## Repository map

```text
.
├── thesis/               # THE MANUSCRIPT
│   ├── chapters/ · es/   #   English sources · required Spanish edition
│   ├── versions/         #   immutable per-revision snapshots, PDFs and the PDF archive
│   ├── reproducibility/  #   anonymous reproduction package
│   ├── editorial-reviews/#   dated editorial review records
│   ├── CHANGELOG.md      #   manuscript revision history (Spanish: CHANGELOG.es.md)
│   └── question-control.json · research-control.json  # locked questions/objectives
├── experiments/          # EVIDENCE: cex_dex_mvp (simulator, protocols), empirical_data (paused), historical prototypes
├── notebooks/ · data/    # narrative notebooks · raw/processed data boundary (large data stays out of Git)
├── apps/web/             # PUBLIC SITE: Vite + React research site and artifact viewer
├── apps/app/             # App: standalone Expo CEX/DEX dashboard (code merged; Azure deployment pending)
├── packages/             # content (typed thesis metadata) and ui (shared tokens)
├── infra/                # Azure VM and student notebook hub, microworld, JupyterLite, PocketBase
├── docs/ · .agents/      # public research notes (+ docs/es) · task ledger and workflow notes
├── scripts/              # RELEASE AND CHECK TOOLING: release-*, check-*, version.mjs
├── CHANGELOG.md          # workspace / editorial UI changelog (Spanish: CHANGELOG.es.md)
└── VERSION · VERSION_HISTORY*.json · release-state.json  # versions and the release record
```

The experiment folder `experiments/cex_dex_preliminary/` and the `thesis/preprint/` draft document an earlier mechanism-first analysis from 29 October 2026. They are historical context, not the current manuscript or its evidence.

## Project status

- **Versions.** The workspace/editorial UI version and the manuscript revision are independent sequences. The release block below is generated from the repository, and the manuscript section mirrors the newest entry of [thesis/CHANGELOG.md](thesis/CHANGELOG.md). A revision counts as published only when its tag (`vX.Y.Z` for the UI, `manuscript-vX.Y.Z` for the manuscript) exists on [GitHub](https://github.com/edwardcalderon/Master-s-thesis/releases); a version prepared in an open pull request is a candidate, not a release.
- **Open work.** [Issue #44](https://github.com/edwardcalderon/Master-s-thesis/issues/44) is the single consolidated tracker for all remaining work; it supersedes #14, #23, #39 and #42, which are closed and kept as the audit record. Remaining items: the App Azure deployment and live operational checks, the Azure student notebook hub deployment, full assistive-technology and mobile-performance review, and advisor review of the THESIS-006 forecast targets and representative-agent/ODD assumptions. No THESIS-006 forecast protocol is frozen and DATA-001 market-data work is paused.
- **Governance.** As of 2026-12-17 the GitHub API reports `main` as unprotected with no rulesets. An administrator must require the release-verification check before relying on it as a merge gate. Release PRs are reviewed from a temporary branch; `main` is never tagged before merge.

<!-- versioning:release:start -->
**Workspace/editorial UI version:** `v0.1.25`
**Published releases:** [GitHub releases](https://github.com/edwardcalderon/Master-s-thesis/releases) · publish a tag only after the release flow passes
<!-- versioning:release:end -->

<!-- versioning:manuscript:start -->
## 📄 Manuscript Changes (v0.8.20)

### Summary

- Rewrites the manuscript around the approved proposal: the approved title, research question, general objective and OE1-OE6 are the controlling wording, the ODD specification, experimental design, results, discussion and conclusions are reorganized into eight chapters, and earlier results are kept as supporting analyses.

For the full manuscript history, see [thesis/CHANGELOG.md](./thesis/CHANGELOG.md) and the [bilingual PDF archive](thesis/versions/PDF_ARCHIVE.md).
<!-- versioning:manuscript:end -->

## 📋 Latest Changes (v0.1.25)

### Summary

- Rewrites the manuscript around the approved proposal: the approved title, research question, general objective and OE1-OE6 are the controlling wording, the ODD specification, experimental design, results, discussion and conclusions are reorganized into eight chapters, and earlier results are kept as supporting analyses.
- Shows the approved research question and title, and relabels the two earlier evaluation questions as supporting analyses in the evidence ledger and reproducibility list.

For full version history, see [CHANGELOG.md](./CHANGELOG.md) and [GitHub releases](https://github.com/edwardcalderon/Master-s-thesis/releases).

## Local development

```bash
pnpm install
pnpm dev
```

The web app runs on `http://localhost:5173`. The App MVP has a separate setup and deployment guide in [apps/app/README.md](apps/app/README.md). Production checks are:

```bash
pnpm version:check
pnpm language:check
pnpm lint
pnpm typecheck
pnpm build
pnpm docs:build
```

## Thesis PDF

The public site offers only the final English PDF and the required Spanish PDF. Contributors can compile the paired manuscripts locally with:

```bash
cd thesis
make pdf
```

`make pdf` builds `thesis/main.pdf` (English) and `thesis/es/main.pdf` (Spanish); an English-only build is incomplete. PDF binaries outside `thesis/versions/` are ignored by Git so the two language sources remain canonical.

## Language policy

- English (`en`) is the primary language for the overview, site, documentation and canonical thesis source; the app opens in English and remembers the reader's choice.
- The app, documentation, notebooks, changelogs and release ledger have Spanish companions, and every manuscript revision must include a Spanish (`es`) translation.
- Both PDFs share one manuscript revision and are built and published together. Run `pnpm language:check` to verify translation structure, paired documents, release history, revision parity and citation-key parity; CI runs it and compiles both PDFs.

See the [language policy](docs/language-policy.md) for the source and publishing rules.

## Release tracking

[`@edcalderon/versioning`](https://www.npmjs.com/package/@edcalderon/versioning) handles workspace SemVer bumps, and `pnpm release:patch` is the single entry point for every release. It records matched English and Spanish entries: UI releases in [CHANGELOG.md](CHANGELOG.md), manuscript revisions in [thesis/CHANGELOG.md](thesis/CHANGELOG.md). The repository synchronizer then projects the versions into `VERSION`, both release ledgers, both app locale files, both LaTeX version macros, and the release block and manuscript section of both READMEs. `pnpm version:check` fails when a README is out of step with either changelog.

The site header and footer display the workspace/editorial UI version, and the footer links to the release list so an unpublished working version is never presented as an existing release. Configuration lives in [`versioning.config.json`](versioning.config.json).

```bash
pnpm version:validate  # validates @edcalderon/versioning plus thesis artifacts
pnpm readme:update     # syncs README summaries from both changelogs
pnpm secrets:check     # scans staged changes through the versioning secrets extension
pnpm release:preparation:check # checks staged versioned-surface changes against their scope
pnpm release:state:check # validates the release-patch manifest required for version changes
pnpm release:patch -- --manuscript --summary "English manuscript summary" --summary-es "Resumen del manuscrito"
pnpm release:patch -- --ui --ui-summary "English UI summary" --ui-summary-es "Resumen de interfaz"
pnpm release:patch -- --manuscript --summary "..." --summary-es "..." --ui --ui-summary "..." --ui-summary-es "..."
pnpm release:verify    # all local release gates, including bilingual PDF builds
```

| Changed surface | Required command | Version that advances |
| --- | --- | --- |
| Bilingual manuscript only | `pnpm release:patch -- --manuscript --summary "..." --summary-es "..."` | Manuscript revision only |
| Editorial UI only | `pnpm release:patch -- --ui --ui-summary "..." --ui-summary-es "..."` | Workspace/UI version and UI checkpoint only |
| Manuscript and editorial UI | Both localized summary pairs with their scope flags | Both sequences |

Select exactly the scope or scopes that changed, and never edit version macros, package versions, checkpoints or tags by hand. See the [release procedure](docs/release-process.md) for scope detection, archive requirements, local and CI enforcement, tag names and the release-readiness record.

## GitHub Pages

Pushes to `main` run [`.github/workflows/pages.yml`](.github/workflows/pages.yml). The workflow builds the web app, copies the public docs, notebooks, both thesis PDFs and the READMEs into the static artifact, and publishes the result with GitHub Pages.
