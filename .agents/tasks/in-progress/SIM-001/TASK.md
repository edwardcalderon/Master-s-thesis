# SIM-001 — Browser-side reproducible simulation playground

- **Owner:** `edcalderon`
- **Status:** IN PROGRESS
- **Focus:** Secondary implementation track; THESIS-001 remains the current focus.
- **Started:** 2026-11-13

## Goal

Build an interactive simulation playground for examining the thesis mechanisms and
hypotheses in real time. It must work on static GitHub Pages: user-selected scenarios
and bounded model computations run in the browser, and larger outputs are reduced to
lightweight, versioned summaries before they are loaded.

## Architecture constraints

- No required application server or paid compute service for the core playground.
- Keep initial calculations deterministic and bounded. Expose their assumptions, model
  version, inputs, and calculated metrics so a scenario can be reproduced.
- Large stochastic sweeps and trajectories must not be downloaded or recomputed as a
  default UI action. Use compact, checksummed precomputed summaries for those views;
  consider a Web Worker only when measured client computation makes it necessary.
- Any server-side compute proposal must document why browser execution or a compact
  static artifact cannot meet the use case, plus hosting and reproducibility implications.
- Keep browser calculations in parity with the versioned Python reference model; do not
  present synthetic mechanism results as empirical findings or validated hypotheses.

## Acceptance criteria

- A responsive bilingual web playground allows users to inspect deterministic E0/E1
  tracking and E2 fixed-sale depth scenarios with live, bounded parameter changes.
- E0/E1 outputs include the CEX and DEX path, no-arbitrage band, peak absolute error,
  excess error, and sustained return tick, matching the reference event order.
- E2 outputs compare the same fixed sale at full and reduced proportional reserve depth,
  preserving starting marginal price and displaying absolute log-price impact.
- A compact held-out nonlinear-map evidence view exposes aggregate L0/Hyb findings,
  a selectable metric chart, and all 32 confirmation cells with provenance and limits.
- A compact bilingual H2 view exposes post-recovery excess area by depth, panic/no-panic
  departure episodes, and the shallow fixed-capacity counterfactual from checksummed
  precomputed outputs; it states that the replay reuses existing seeds and is exploratory.
- The UI identifies model/config versions, synthetic scope, assumptions, and reproducible
  scenario inputs; selected settings can be copied or exported.
- Workloads are bounded in browser and do not depend on a backend. Future stochastic
  views use compact precomputed summaries unless a separately reviewed need justifies
  client computation or a service.
- Accessibility, narrow layouts, and static-site relative asset paths are preserved.

## Dependencies

- THESIS-001 versioned model, configuration, and mechanism contract.
- Existing bilingual locale dictionaries and static GitHub Pages build.

## Progress

- Confirmed the web app is a React/Vite client build with English/Spanish dictionaries
  and no API service dependency.
- The graph MCP transport is closed in this workspace; implementation discovery used
  direct source inspection as the documented fallback.
- Ported the deterministic E0/E1 and E2 calculations from model 0.3.0 to a browser
  module. E0/E1 exposes bounded controls for shock, capacity, band, delay, and horizon;
  its chart and return/error metrics follow the reference model's event order and
  sustained two-tick return rule. E2 compares an identical fixed sale at full and
  proportionally reduced reserve depth.
- Connected both scenarios to the bilingual UI, with local JSON scenario copy, explicit
  synthetic-scope language, responsive layout, and an inline SVG chart. No plotting
  dependency, API call, or server compute is required for these scenarios.
- Updated the landing hero to use the exact English and Spanish thesis titles and removed
  the metadata-heavy hero panel. The manuscript abstract now leads the content below the
  title, followed by the playground; E0/E1 and E2 tabs were reviewed in both languages.
- Added the manuscript's exact English and Spanish abstracts and keyword lists to the
  site, with language checks that compare the title and abstract against both LaTeX
  editions. The static and hydrated browser titles match the manuscript title.
- Removed manuscript-source download controls and changed the Pages workflow to publish
  only the final English and Spanish PDFs in its thesis artifact directory.
- Verified GitHub Pages run 43459607132: both PDFs compiled, the PDF-only artifact check
  passed, the artifact uploaded, and deployment completed after Pages was enabled.
- `pnpm --filter @tesis/web typecheck`, `pnpm --filter @tesis/web build`, and
  `pnpm language:check` pass. The latest web build reports 89.34 KB gzip for JS.
- Added `HybridEvidence.tsx`, backed by the checksummed static bundle generated from
  `cex-dex-hybrid-1d1d9d2f8c5b`; the bilingual view toggles among price/flow and
  one-step/recursive errors, groups cells by depth and condition, and expands to the
  full 32-cell table. It labels the no-future-flow-input limit and synthetic scope.
- Added `RevisionFindings.tsx` using the reproducible H2 review export. It visualizes the
  paired post-recovery contrast across depth, panic-ablation outcomes, and linked versus
  initial-reserve arbitrage-cap summaries; bilingual provenance records 9,000 paths and
  7,200 exact archived metric matches.
- Updated the website abstracts and rule labels to reflect v0.8.4 and describe the LP
  mechanism as threshold withdrawal; the older whole-horizon peak label now states that
  it includes the imposed shock.

## Historical state — workspace v0.1.10 / manuscript v0.8.4

The deterministic E0/E1/E2 playground and bilingual L0/Hyb and H2 evidence panels are
present in the static web app. The H2 panel summarizes a post-hoc replay of existing
synthetic seeds; it does not run that stochastic experiment in the browser. The separate
server/database and 3D continuously evolving world remain out of scope here.

## Remaining work

- Complete a full keyboard/focus audit; targeted keyboard, reduced-motion, bilingual,
  and narrow-layout checks are recorded below but do not satisfy the full audit.
- Hand off E3/current confirmation views and their compact artifact schema to
  [SIM-002](../SIM-002/TASK.md). Use v0.6.0 data and visualise first recovery versus terminal tracking and later departures; keep the
  older H1c holdout labeled historical. SIM-002 also owns the illustrative event traces
  needed for faithful 3D playback. Do not load full trajectory sweeps by default.
- Add scenario share/export metadata and document exact reproduction steps and run provenance.
- Review client bundle size and use a Web Worker only if profiling demonstrates a need.


## Current interface and provenance status — 2026-12-01

The landing page distinguishes Project v0.1.14 from Manuscript version v0.8.13. The
release checkpoint gate verifies that the research view and standalone simulator
dashboard both report the current UI checkpoint from `apps/web/ui-versions/current.json`.
The manuscript value is read from the paired LaTeX `\revisionManuscrito` macros and
checked by `pnpm thesis:ui:sync`; the production web build passes.

The bilingual evidence section now has an aggregate replay and a separate, deterministic
21-state confirmation-path replay. The latter regenerates one selected case from the
frozen protocol/source/seed and checks its event landmarks and complete path summary
against the accepted primary and repeat exports. Its 3D scene uses the shared
`WorldCanvas`; the fixture, source hashes, and limitations are exposed in the interface.
It is a selected illustrative case, not a representative estimate or an inferential
sample, and it does not complete SIM-002's wider evidence requirements.

Targeted production-preview browser review at 1366×900, 768×1024, and 390×844 found no
document-level horizontal overflow. Review covered both locales, with the phone-width
check repeated in English and Spanish. At 390×844 with `prefers-reduced-motion: reduce`,
timed playback is disabled, explanatory notes are visible in both languages, and manual
tick stepping works. The mobile navigation opens with Enter, closes with Escape, and
returns focus to its trigger. Evidence playback stops at tick 20 when repeat is off and
wraps when repeat is on; switching to a background tab pauses it at the current tick.
These are targeted checks, not a full playground keyboard/focus audit. Deployed checks,
scenario share/export reproduction documentation, and full keyboard review remain open.
`pnpm --filter @tesis/web lint`,
`pnpm --filter @tesis/web build`, the deterministic replay `--check`, and
`git diff --check` pass. The build reports the existing JavaScript chunk warning above
500 kB, which remains a bundle-size review item.

## Provenance hash audit — 2026-12-02

The deterministic scenario export had a stale `modelSource.sha256`: its pinned value
matched the `model.ts` file from commit `cb03d126` (workspace v0.1.4), while the current
model source hash is `bb53f62e…18a5` after reserve fields were added to each tracking
state. The deterministic config hash and both stochastic source/config hashes match.

The current local patch updates the deterministic source pin and bilingual scenario
guidance, and adds `pnpm playground:provenance:check` to `release:verify` for all four
source/configuration pins. The focused provenance check, deterministic and stochastic
browser/Python parity checks, web typecheck, and `git diff --check` pass. The release flow prepared UI version v0.1.16 and checkpoint v26. The full
`pnpm release:verify` run passed all 18 gates, including source provenance, simulator
parity, type checks, build, and bilingual blind-PDF/layout checks. No tag or release has
been created; the candidate is awaiting review in PR #27.
