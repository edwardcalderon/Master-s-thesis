# Master Thesis Lab

An open, reproducible research workspace for a master thesis. English is the primary language for the project, website, and documentation. Every thesis release includes a required Spanish translation of the manuscript PDF.

The public web app, project documentation, notebooks, changelog, and release history have English and Spanish editions. The app opens in English and lets readers switch languages at any time. [Read this project overview in Spanish](README.es.md).

The public experience is inspired by the useful parts of [GeoAuPredict](https://github.com/edwardcalderon/GeoAuPredict): a clear research overview, a notebook explorer, a docs surface, and an artifact-oriented GitHub Pages deployment. Application-specific gold-prediction code and heavyweight services are intentionally left out until the thesis needs them.

## 📋 Latest Changes (v0.1.12)

### Added

- Added a pinned, source-only reproduction package and archived manuscript PDFs through v0.8.12, with checksums and provenance for the reported synthetic analyses.
- Added the current manuscript version, bilingual thesis summaries, and links to the repository's principal data and execution manifests to the research site.

### Changed

- Updated the bilingual manuscript to v0.8.12 with the corrected zero-displacement feature encoding and regenerated realized-flow analysis; the project release version remains independently tracked as v0.1.12.
- Refined the responsive research interface, including the stepwise model explanation, interactive example playback, reusable 3D system diagrams, and a more selective data panel.

### Fixed

- Replaced redundant downloads of intermediate files with direct links to the principal versioned data artifacts and manifests already stored in the repository.
- Clarified the distinction between reproducible synthetic results and open empirical validation, prediction-target, and model-scope work; SIM-001 and THESIS-006 remain in progress.

For full version history, see [CHANGELOG.md](./CHANGELOG.md) and [GitHub releases](https://github.com/edwardcalderon/Master-s-thesis/releases).

# Changelog

All notable changes to this research workspace are documented here. Releases follow semantic versioning and are prepared with `@edcalderon/versioning`.

For full version history, see [CHANGELOG.md](./CHANGELOG.md) and [GitHub releases](https://github.com/edwardcalderon/Master-s-thesis/releases)

## Earlier preliminary manuscript — 29 Oct 2026

This earlier mechanism-first draft studied CEX/DEX price tracking, bounded arbitrage, and liquidity fragility. The active bilingual manuscript is v0.8.0. It retains the confirmatory H1–H3 and engineering sensitivity evidence, adds formal CPMM checks and a held-out band-aware map comparison, and records the limits of synthetic findings; earlier sources are preserved in the version archive.

- The public site publishes the final English and required Spanish PDFs after the paired build.
- [Current reproducible MVP](experiments/cex_dex_mvp/README.md)
- [Compilation instructions](thesis/preprint/README.md)
- [Preliminary CPMM simulation](experiments/cex_dex_preliminary/cex_dex_preliminary.py)
- [Methods and limitations](experiments/cex_dex_preliminary/PRELIMINARY_ANALYSIS_2026-10-29.md)
- [Summary metrics](experiments/cex_dex_preliminary/results/preliminary_summary.csv)

The E0-E3 outputs are synthetic mechanism checks, not empirical market validation.

## Monorepo map

```text
.
├── apps/web/             # Vite + React public landing page and artifact viewer
├── packages/content/     # Typed thesis, notebook, and documentation metadata
├── packages/ui/          # Shared visual tokens for future apps
├── docs/                 # Public research notes and Spanish companions in docs/es/
├── notebooks/            # Linkable Jupyter notebooks and Spanish companions in notebooks/es/
├── thesis/               # Manuscript workspace; Pages publishes paired PDFs only
│   └── es/                # Required Spanish edition
├── data/                 # Raw/processed boundaries; large data stays out of git
├── .github/workflows/    # GitHub Pages build and deploy
├── VERSION               # Single public release version
├── VERSION_HISTORY.json  # English release ledger
└── VERSION_HISTORY.es.json # Spanish release ledger
```

## Local development

```bash
pnpm install
pnpm dev
```

The web app runs on `http://localhost:5173`. Production checks are:

```bash
pnpm version:check
pnpm lint
pnpm typecheck
pnpm build
pnpm docs:build
```

## Thesis PDF

The public site offers only the final English PDF and required Spanish PDF. Contributors can compile the paired manuscripts locally with:

```bash
cd thesis
make pdf
```

`make pdf` builds both `thesis/main.pdf` (English) and `thesis/es/main.pdf` (Spanish). The Pages workflow publishes both beside the source; an English-only build is incomplete. Build outputs are ignored, while paired PDFs for the latest five manuscript snapshots are intentionally archived in `thesis/versions/` with page counts and SHA-256 checksums.

## Language policy

- English (`en`) is the primary language for the project overview, site, and documentation.
- The web app, documentation, notebooks, changelog, and release ledger have Spanish companions; the app defaults to English and remembers the reader's choice.
- The thesis is authored in English first and must ship with a Spanish (`es`) translation for every manuscript revision.
- The English and Spanish PDFs use the same manuscript revision and are built and published together. The site displays that revision and synchronizes it, the approved question, and the abstract from the paired LaTeX sources. The site opens English by default and exposes both versions.
- Run `pnpm language:check` to check app translation structure, paired documentation/notebooks, release history, and manuscript revision parity. CI runs this check and compiles both PDFs.

See [`docs/language-policy.md`](docs/language-policy.md) for the source and publishing rules.

## Version tracking

The repository keeps three identifiers separate: the workspace/project release version in `VERSION`, the bilingual manuscript revision in `\revisionManuscrito`, and the editorial UI source checkpoint (`v1`, `v2`, …) in `apps/web/ui-versions/`. The UI checkpoint is design history; it is not a release tag or a semantic version. The site reads the project and manuscript versions from their synchronized sources.

<!-- versioning:release:start -->
**Project version:** `v0.1.12` · tracked in `VERSION`
**History:** [Project changelog](CHANGELOG.md) · tags are published after the patch is reviewed and merged
<!-- versioning:release:end -->

A release patch must select at least one scope. The project version advances for every repository patch; the manuscript revision and editorial UI checkpoint advance only when their scopes are selected. Prepare the bilingual changelog entry for the next project patch before running the command.

```bash
pnpm version:validate
pnpm release:patch -- --manuscript --manuscript-summary "Short bilingual revision summary"
pnpm release:patch -- --ui --ui-summary "Short UI checkpoint summary"
pnpm release:patch -- --manuscript --ui --manuscript-summary "..." --ui-summary "..."
pnpm release:patch -- --dry-run --manuscript --manuscript-summary "..."
```

`--manuscript` increments the shared English/Spanish revision, synchronizes the website question and abstract, captures the simulator source and active evidence inputs, creates a versioned source snapshot, rebuilds its paired PDFs, and updates the PDF archive index. `--ui` captures `apps/web/src` in the next numbered checkpoint. Either scope may be used alone. The pre-commit and pull-request release gate checks citation keys and bibliography parity, synchronizes active sources with their archived manuscript and UI revisions, verifies evidence-package and PDF hashes/page counts, and requires a current `release-patch-state.json` manifest. This guard makes manual version bumps fail verification when they do not follow the release command.

The current research state and evidence limits are summarized in [`thesis/README.md`](thesis/README.md). Citation checks validate source consistency and structure; they do not judge whether a cited work substantively supports a claim.

The command does not commit or publish. Review the changelogs, generated snapshot, checkpoint (if selected), and verification output; then commit and tag the project version after review and merge.

## GitHub Pages



Pushes to `main` run [`.github/workflows/pages.yml`](.github/workflows/pages.yml). The workflow builds the web app, copies the public docs and notebooks into the static artifact, and publishes the result with GitHub Pages.
