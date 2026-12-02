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
- Review client bundle size and use a Web Worker only if profiling demonstrates a need.


## Interface and provenance status — as of 2026-12-01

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
These are targeted checks, not a full playground keyboard/focus audit. Deployed checks
and full keyboard/focus review remain open. Scenario export/import reproduction steps
are documented in English and Spanish; the 2026-12-02 follow-up below adds hash checks.
`pnpm --filter @tesis/web lint`,
`pnpm --filter @tesis/web build`, the deterministic replay `--check`, and
`git diff --check` pass. The build reports the existing JavaScript chunk warning above
500 kB, which remains a bundle-size review item.

## Current-main bilingual release verification — 2026-12-02

`pnpm release:verify` passed all 17 gates on the code commit
`f8d2f7a9b95b42fda1d63a0967bb1e9ca033fb7b` and was rerun successfully on the exact
synchronized `main` head `18a0cc7beaa95891f8062449f175a37bcf78b3e0`. The active metadata
agrees on project/UI v0.1.14, checkpoint v24, and
manuscript v0.8.13. The verifier confirmed bilingual website/manuscript synchronization,
55 shared citation keys, five archived bilingual PDF pairs, blind-review metadata,
and layout checks; the named and double-blind English/Spanish PDFs rebuilt successfully.
The first full run required process permission because one gate performs a read-only Git
status subprocess that the default sandbox blocked. The rerun on `18a0cc7` made no
checked-in manuscript/UI source, version, tag, or archive changes; generated PDFs are
local build outputs and the working tree remained clean.
The existing browser and deployment acceptance gaps above remain open.

## Keyboard and scenario-provenance follow-up — 2026-12-02

The deterministic E0/E1 and E2 JSON exports include validated inputs, reported-result
snapshots, model/configuration versions, and source/configuration SHA-256 pins. The
seeded model 0.4 export includes the seed, playback tick, bounded inputs, model/config
versions, and source/configuration pins. `apps/web/src/features/playground/SCENARIOS.md`
documents English and Spanish restore and reproduction instructions. A checksum audit
found that the deterministic model pin had remained at the pre-v0.1.13 checksum after
the tracking result added reserve fields; it now matches the current source. The new
`playground:provenance:check` gate checks both model/config pairs and runs on pre-commit
and during the full release verification.

The local keyboard walkthrough on 2026-12-02 verified the first-stop skip link on the
research and dashboard views, activation of its main-content target, keyboard selection
of the event-flow stage and E0/E1/E2/seeded modes, accessible names on bounded controls,
slider adjustment, the focusable 3D scene, and the seeded playback controls. The canvas
description now lists arrow-key rotation and Home reset; its supported shortcuts are
also exposed with `aria-keyshortcuts`. Focus indicators now cover form controls and
disclosures. This is a targeted keyboard pass in the local build, in both interface
languages where rendered; it is not a complete screen-reader or deployed-site audit.
The full keyboard/focus and deployment acceptance gates remain open.

## Local-main provenance and release status — 2026-12-02

The published baseline is UI v0.1.14 / checkpoint v24 and manuscript v0.8.14. Local
`main` now has a prepared UI-only candidate v0.1.15 / checkpoint v25; the manuscript
revision remains v0.8.14. The patch contains a staged-source-aware provenance checker
for deterministic and seeded model/configuration pairs, bilingual reproduction steps,
skip links for the research and dashboard main regions, and clearer keyboard guidance
for the 3D canvas. The release preparation exposed a missed checkpoint marker in the
simulator dashboard; the release script now advances both live UI markers together.

`pnpm release:verify` passes all 18 gates, including four provenance pins, citation and
language parity, archived bilingual PDF hashes, UI checkpoint matching, simulator
invariants, 72 deterministic tracking paths, five fixed-sale depth cases, 144 seeded
ABM paths, workspace lint/type checks, and manuscript layout/blind-PDF checks. Candidate
commit `77e61d3` is on local `main` and pushed to draft PR
[#28](https://github.com/edwardcalderon/Master-s-thesis/pull/28), based on production
`main` at `12a7b24`. It is not merged, tagged, or deployed; production remains v0.1.14 /
v24. Both required PR workflows passed on candidate review head `5108deb`: App CI run
`46988738997` and release verification run `46988738939`. Draft PR #27 declares v0.1.16
/ v26 from an older base and must not be merged or tagged ahead of #28. Full assistive-technology,
deployed-site, and physical-device performance reviews remain open.
