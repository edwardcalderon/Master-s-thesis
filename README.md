# Master Thesis Lab

An open, reproducible research workspace for a master thesis. English is the primary language for the project, website, and documentation. Every thesis release includes a required Spanish translation of the manuscript PDF.

The public web app, project documentation, notebooks, changelog, and release history have English and Spanish editions. The app opens in English and lets readers switch languages at any time. [Read this project overview in Spanish](README.es.md).

The current research question, contribution, evidence, limitations, and release readiness are documented in the [thesis status](thesis/README.md).

The released baseline is workspace/editorial UI v0.1.14, manuscript v0.8.13, and UI checkpoint v24. PR #26 is merged; the UI-only tag verification and Pages deployment passed. The next UI-only patch, v0.1.15 / checkpoint v25, is in draft [PR #27](https://github.com/edwardcalderon/Master-s-thesis/pull/27); its release CI passes, while browser/deployed review remains pending. It is not tagged or published, and the manuscript revision and archived PDFs remain v0.8.13. See the [thesis status](thesis/README.md) and [release process](docs/release-process.md).

The public experience is inspired by the useful parts of [GeoAuPredict](https://github.com/edwardcalderon/GeoAuPredict): a clear research overview, a notebook explorer, a docs surface, and an artifact-oriented GitHub Pages deployment. The default branch also includes App, a standalone Expo dashboard for CEX/DEX telemetry and bounded thesis scenarios. Its code is merged; Azure deployment and live operational checks remain open in [master follow-up #23](https://github.com/edwardcalderon/Master-s-thesis/issues/23).

## 📋 Latest Changes (v0.1.15)

### Summary

- Improve local dashboard navigation and defer interactive and below-fold views to reduce initial payload; retain the bilingual research and evidence paths.

### Security

- Require an explicit written-permission assertion at both the Kraken CLI and direct fetch boundary before collection; no CEX data were collected.

For full version history, see [CHANGELOG.md](./CHANGELOG.md) and [GitHub releases](https://github.com/edwardcalderon/Master-s-thesis/releases).

# Changelog

All notable changes to this research workspace are documented here. Releases follow semantic versioning and are prepared with `@edcalderon/versioning`.

For full version history, see [CHANGELOG.md](./CHANGELOG.md) and [GitHub releases](https://github.com/edwardcalderon/Master-s-thesis/releases)

## Earlier preliminary analysis — 29 Oct 2026

The material below documents an earlier mechanism-first analysis of CEX/DEX price tracking, bounded arbitrage, and liquidity fragility. It is historical context, not the current manuscript description. The released v0.8.13 bilingual manuscript is the current revision; see the [thesis status](thesis/README.md) for the research question, contribution, evidence, limitations, and remaining work.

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
├── apps/app/             # Standalone Expo CEX/DEX dashboard (merged on main)
├── packages/content/     # Typed thesis, notebook, and documentation metadata
├── packages/ui/          # Shared visual tokens for future apps
├── docs/                 # Public research notes and Spanish companions in docs/es/
├── notebooks/            # Linkable Jupyter notebooks and Spanish companions in notebooks/es/
├── thesis/               # Manuscript workspace; Pages publishes paired PDFs only
│   └── es/                # Required Spanish edition
├── data/                 # Raw/processed boundaries; large data stays out of git
├── .github/workflows/    # GitHub Pages build and deploy
├── VERSION               # Workspace/editorial UI SemVer; manuscript revision is separate
├── VERSION_HISTORY.json  # English release ledger
└── VERSION_HISTORY.es.json # Spanish release ledger
```

## Local development

```bash
pnpm install
pnpm run dev:all
```

This starts the thesis site at `http://localhost:5173`, the Expo dashboard served by Metro at `http://localhost:8081`, PocketBase at `http://localhost:8090`, and Mailpit at `http://localhost:8025`. Press Ctrl+C to stop the foreground services together. Use `pnpm run dev:web` to run only the thesis site. The evidence section's **Open simulator dashboard** action stays on the current origin at `#simulator`, including during local development. The App MVP has a separate setup and deployment guide in [apps/app/README.md](https://github.com/edwardcalderon/Master-s-thesis/blob/main/apps/app/README.md); its Azure deployment has not been performed. Production checks are:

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

`make pdf` builds both `thesis/main.pdf` (English) and `thesis/es/main.pdf` (Spanish). The Pages workflow publishes both beside the source; an English-only build is incomplete. PDF binaries are ignored by default so the two language sources remain canonical.

## Language policy

- English (`en`) is the primary language for the project overview, site, and documentation.
- The web app, documentation, notebooks, changelog, and release ledger have Spanish companions; the app defaults to English and remembers the reader's choice.
- The thesis is authored in English first and must ship with a Spanish (`es`) translation for every manuscript revision.
- The English and Spanish PDFs use the same manuscript revision and are built and published together. The site displays that revision and synchronizes it, the approved question, and the abstract from the paired LaTeX sources. The site opens English by default and exposes both versions.
- Run `pnpm language:check` to check app translation structure, paired documentation/notebooks, release history, manuscript revision parity, and citation-key validity and parity across both editions. CI runs this check and compiles both PDFs.

See [`docs/language-policy.md`](docs/language-policy.md) for the source and publishing rules.

## Version tracking

[`@edcalderon/versioning`](https://www.npmjs.com/package/@edcalderon/versioning) handles workspace SemVer bumps. The scoped release command writes matched English and Spanish changelog summaries when the UI scope is selected. The repository synchronizer projects the version into `VERSION`, both release histories, both app locale files, both LaTeX workspace-version macros, and the release blocks in both READMEs. `pnpm readme:update` copies the populated English and Spanish changelog entries into their matching README summaries. A separate manuscript-revision macro keeps the thesis editions paired.

<!-- versioning:release:start -->
**Workspace/editorial UI version:** `v0.1.15`
**Published releases:** [GitHub releases](https://github.com/edwardcalderon/Master-s-thesis/releases) · publish a tag only after the release flow passes
<!-- versioning:release:end -->

The site header and footer display the workspace/editorial UI version. The footer links to the release list so an unpublished working version is never presented as an existing GitHub release. Configuration lives in [`versioning.config.json`](versioning.config.json).

```bash
pnpm version:validate  # validates @edcalderon/versioning plus thesis artifacts
pnpm thesis:citations:check  # resolves citation keys and checks bilingual parity
pnpm readme:update     # syncs both README summaries from their changelogs
pnpm secrets:check     # scans staged changes through the versioning secrets extension
pnpm release:preparation:check # checks staged versioned-surface changes against their scope
pnpm release:state:check # validates the release-patch manifest required for version changes
pnpm release:patch -- --manuscript --summary "English manuscript summary" --summary-es "Resumen del manuscrito"
pnpm release:patch -- --ui --ui-summary "English UI summary" --ui-summary-es "Resumen de interfaz"   # optional
pnpm release:patch -- --manuscript --summary "Manuscript summary" --summary-es "Resumen del manuscrito" --ui --ui-summary "UI summary" --ui-summary-es "Resumen de interfaz"
pnpm release:verify
```

Use `pnpm release:patch` for every manuscript or editorial UI version release; do not bump versions or create release tags by hand. This applies to version releases, not ordinary commits that do not release a versioned surface. Select the scope from the files being released:

| Changed surface | Required command | Version that advances |
| --- | --- | --- |
| Bilingual manuscript only | `pnpm release:patch -- --manuscript --summary "..." --summary-es "..."` | Manuscript revision only |
| Editorial UI only | `pnpm release:patch -- --ui --ui-summary "..." --ui-summary-es "..."` | Workspace/UI version and UI checkpoint only |
| Manuscript and editorial UI | Include both localized summary pairs with their scope flags | Both sequences |

For every version release, select exactly the scope or scopes that changed: the UI patch
is optional only when no UI release is included, and the manuscript patch is optional only
when no manuscript release is included. If both surfaces change, prepare both in one
command. Every changed release surface must be selected. Do not update version macros,
package versions, checkpoints, or tags manually.

The scope-aware release guard was merged into `main` by PR #21. A repository administrator still needs to verify branch protection and require its release-verification status check; the connected GitHub account could not inspect that setting. Remaining work is tracked in canonical checklist [#23](https://github.com/edwardcalderon/Master-s-thesis/issues/23); issue #14 remains open as the acceptance record.

See the [release procedure](docs/release-process.md) for scope detection, paired archive
requirements, local and CI enforcement, tag names, and the current release-readiness
status. The [thesis status](thesis/README.md) records the current research evidence,
limitations, and open work.

## GitHub Pages

Pushes to `main` run [`.github/workflows/pages.yml`](.github/workflows/pages.yml). The workflow builds the web app, copies the public docs and notebooks into the static artifact, and publishes the result with GitHub Pages.
