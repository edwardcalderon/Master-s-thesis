# Task ledger

Owner convention: **Ed Calderón (`edcalderon`)** unless an entry names another owner.
Exactly one IN PROGRESS task is marked CURRENT FOCUS. Internal task notes are
maintained in English.

| ID | Owner | Focus | Status | Task folder | Task | Acceptance criteria | Dependencies |
| --- | --- | --- | --- | --- | --- | --- | --- |
| THESIS-001 | edcalderon | — | **IN PROGRESS** | [`tasks/in-progress/THESIS-001/`](tasks/in-progress/THESIS-001/TASK.md) | Build the reproducible CEX/DEX hypothesis MVP for the mechanical H1a/H1b contrasts. | Versioned mechanics and current synthetic findings are documented; close after advisor review of representative-role assumptions and the ODD/model contract. | THESIS-006 model-credibility follow-up; DATA-001 empirical validation remains separate. |
| LANG-001 | edcalderon | — | **DONE** | [`tasks/done/LANG-001/`](tasks/done/LANG-001/TASK.md) | Finish and audit the bilingual web UI and required bilingual final thesis PDF. | App UI supports English and Spanish; both thesis sources and final PDFs are paired and internally consistent; language/version checks, builds, and browser QA are recorded. Internal docs, notebooks, and working assets may remain English-only. | None. |
| THESIS-002 | edcalderon | — | **DONE** | [`tasks/done/THESIS-002/`](tasks/done/THESIS-002/TASK.md) | Preserve the pre-update manuscript source as an immutable version. | Snapshot `thesis/versions/v0.1.1/` and its index exist; the working manuscript is separately identified as v0.2.0. | None. |
| CHECK-001 | edcalderon | — | **DONE** | [`tasks/done/CHECK-001/`](tasks/done/CHECK-001/TASK.md) | Integrate refscan as the first local pre-submission checker for the thesis. | One command scans both LaTeX editions against the locally available cited-source PDFs and writes separate reviewable reports; BibTeX conversion preserves citations; outputs are advisory and ignored by Git. Current coverage gaps are listed in the generated tracker. | None. |
| REPRO-001 | edcalderon | — | **DONE** | [`tasks/done/REPRO-001/`](tasks/done/REPRO-001/TASK.md) | Deliver an anonymous, one-command reproduction bundle for the accepted synthetic evaluation. | A clean source-only copy runs without Git history or network access and matches every pinned deterministic artifact hash across the full evaluation. | THESIS-006 frozen protocols and accepted output manifests. |
| THESIS-003 | edcalderon | — | **DONE** | [`tasks/done/THESIS-003/TASK.md`](tasks/done/THESIS-003/TASK.md) | Reconcile manuscript claims with reproducible outputs and evaluate H1c on held-out configurations. | Active manuscript evidence traces to versioned runs; held-out disagreements and limits are explicit in both editions. | THESIS-001 model contract and the frozen v0.5.0 confirmation artifacts. |
| DATA-001 | edcalderon | — | **IN PROGRESS** | [`tasks/in-progress/DATA-001/`](tasks/in-progress/DATA-001/TASK.md) | Add a bounded empirical validation path after the synthetic MVP. | Data source, licensing, pair identity, timestamps, ingestion, forecast-time inputs, and external-validity limits are documented and reproducible. | Source rights and a predeclared real pair; coordinate estimand with THESIS-006. |
| SIM-001 | edcalderon | — | **IN PROGRESS** | [`tasks/in-progress/SIM-001/`](tasks/in-progress/SIM-001/TASK.md) | Build a reproducible browser-side simulation playground for inspecting the thesis mechanisms and hypotheses. | Static-hosted UI reproduces bounded deterministic E0/E1/E2 scenarios and serves checksummed bilingual L0/Hyb and H2 mechanism summaries; synthetic scope, model assumptions, run provenance, and limits remain explicit. | THESIS-001 model contract; deeper E3/3D replay and illustrative traces are handed off to SIM-002. |
| SIM-002 | edcalderon | — | **IN PROGRESS** | [`tasks/in-progress/SIM-002/`](tasks/in-progress/SIM-002/TASK.md) | Build an animated 3D findings replay and reproducible sandbox with local saved scenarios. | Bilingual aggregate H1-H3 results, representative/paired replays, local scenario persistence, Canvas 2D fallback, seeded browser/Python parity, and a distinct model 0.4 sandbox are implemented; full assistive-technology/deployment review and measured mobile performance remain open. | SIM-001 browser foundation; current v0.8.12 evidence contract. Shared persistent worlds and evolutionary agents require separate research scope. |
| THESIS-004 | edcalderon | — | **DONE** | [`tasks/done/THESIS-004/TASK.md`](tasks/done/THESIS-004/TASK.md) | Replace generic pending-work language in the final manuscript with precise, findings-led statements. | Audit both language editions; replace vague future-work promises with claims grounded in available findings and specific evidence limits; maintain factual parity. | THESIS-003 evidence reconciliation and the latest versioned experiment outputs. |
| THESIS-005 | edcalderon | — | **DONE** | [`tasks/done/THESIS-005/`](tasks/done/THESIS-005/TASK.md) | Formalize core CPMM mechanics and test a band-aware reduced-map extension under frozen held-out conditions. | Lean CPMM invariants, rational bridge, bounded reduced-map Lyapunov analysis, and first disjoint-seed hybrid comparison are recorded in v0.8.0 with explicit scope limits. | Follow-up open regimes and robustness under THESIS-006; real-market validation under DATA-001. |
| THESIS-006 | edcalderon | **CURRENT FOCUS** | **IN PROGRESS** | [`tasks/in-progress/THESIS-006/`](tasks/in-progress/THESIS-006/TASK.md) | Assess robustness and regime-complete analysis of the hybrid map. | Robustness and held-out prediction checks are reported; complete the deployable-input/state-complete forecast and bounded stability assessment before closing. | Tracked in the consolidated project follow-up [#23](https://github.com/edwardcalderon/Master-s-thesis/issues/23); advisor review through THESIS-001; empirical source rights remain DATA-001. |
| INFRA-001 | edcalderon | — | **IN PROGRESS** | [`tasks/in-progress/INFRA-001/`](tasks/in-progress/INFRA-001/TASK.md) | Keep a browser-local microworld baseline usable without Azure or external services; expose the GitHub-hosted shared snapshot as best-effort; add an independently switchable, bounded Azure compute tier while student credit is active. | Core runs offline and preserves local scenarios; hosted snapshot reports provenance/freshness and falls back cleanly; optional Azure jobs have isolated run IDs, caps, expiry/budget controls, and cannot mutate core/shared state; legacy F1 IaC is replaced before any provisioning. | SIM-002's deferred persistent/evolutionary extension; THESIS-001's reviewed model as the eventual live tick semantics; verify Azure for Students credit/expiry and quota before choosing deployment parameters. |


## Current project status — checked 2026-12-01

### Default-branch baseline

GitHub `main` is at `9e242833bd9e0942e7bede88a9bc9d914e9573ac` and includes PR #26,
which integrates the bilingual simulator dashboard. Its identifiers are workspace/editorial
UI v0.1.14, manuscript v0.8.13, and UI checkpoint v24. The UI-only tag `v0.1.14` is
published and its tag-triggered release-verification workflow passed (run
`46767268514`). The main Pages deployment succeeded in run
`46764677818`. The App code and Azure deployment workflow are in main, but Azure has not
been provisioned and no live App deployment has been verified.

The thesis evidence remains synthetic. The clean reproduction package matches all 50
pinned deterministic artifacts. No synchronized CEX/DEX market evaluation has been
performed. The research site contains bilingual aggregate H1-H3 findings and selected
3D/2D teaching replays; those replays are illustrative, not independent estimates.
The full deployed accessibility review and measured mobile performance remain open.

### Latest published release and local candidate

PR #26 merged the dashboard into `main` and published the UI-only tag `v0.1.14` at
`9e242833bd9e0942e7bede88a9bc9d914e9573ac`. Manuscript v0.8.13 and its archived PDFs
were not changed; the project/UI version advanced from v0.1.13 while the manuscript
version remained fixed. The Pages deployment succeeded. The tag-triggered full release
verification passed in run `46767268514`.
The release date belongs in snapshot/changelog metadata, not in version strings or PDF
filenames.

A subsequent UI-only candidate is prepared locally on `main` as v0.1.15 / checkpoint
v25; manuscript revision remains v0.8.13. The 17-gate `pnpm release:verify` passes,
including bilingual blind-PDF compilation and layout checks. The candidate is not
committed, tagged, or deployed. Direct-refresh and browser-history behavior still need
post-correction browser review; deployed accessibility and mobile-performance criteria
remain open under #14 and #23.

Every manuscript/UI release must use pnpm release:patch. Manuscript and UI scopes are
independent; select each changed surface and omit the other only when it is unchanged.
The merged PR #21 supplies the local and CI checks. A repository administrator still
needs to confirm branch protection and require the release-verification status check;
the connected account cannot inspect or change that setting.

### Evidence and active work

REPRO-001 is DONE. THESIS-006 remains the single CURRENT FOCUS: select and freeze a
forecast target/information set or document why one is not defensible, define complete
state and event order, bound stability claims by mode, and obtain advisor review.
DATA-001 remains IN PROGRESS because CEX data rights and a predeclared synchronized
market window/estimand are unresolved. SIM-001 and SIM-002 remain IN PROGRESS for
deployed accessibility, evidence provenance, and measured mobile performance. INFRA-001
and the App deployment/product work remain IN PROGRESS; App issue #22's runtime tasks
have moved to the same master tracker.

The combined execution checklist is [master follow-up #23](https://github.com/edwardcalderon/Master-s-thesis/issues/23).
Issue #23 is the canonical checklist; issue #14 remains open as the empirical-validation
and robustness acceptance record. Issues #16, #18, and #22 are closed as duplicate
trackers, with their unfinished work retained in #23. Issue #15's v0.8.13 candidate audit
passed and is closed. Issue #17's App MVP implementation is complete. No real-market
performance, deployable forecast, operational threshold, or persistent/evolutionary-agent
result is claimed.

## Historical research status — 2026-11-26 (superseded by the current status below)

The active bilingual manuscript is v0.8.4; its approved main question is unchanged. H1
now interprets the finite-horizon difference from the isolated-pool benchmark. An
exploratory 9,000-path H2 replay on existing seeds separates one-off panic-associated E1
departures from repeated E3 departures, and adds a fixed-initial-reserve capacity control
at shallow depth. All 7,200 reserve-linked-cap paths reproduce archived metrics exactly.
The control reduces the E3 post-recovery area contrast substantially, but the result is
conditional on recovery and one depth; the full factorial remains open. The revised
manuscript uses post-recovery area instead of the shock-dominated whole-horizon peak as
the primary H2 interpretation and retains explicit synthetic/no-market-validation limits.
Both named and double-blind English and Spanish PDFs are to be rendered and layout checked
for this revision.

THESIS-001 remains CURRENT FOCUS for advisor review of representative-role assumptions
and the ODD/model contract. THESIS-006 remains TODO; issue #8 was closed as a tracking
handoff and issue #12 carries its pending capacity/withdrawal modes, fresh robustness
tests, deployable-input forecasting, and bounded stability analysis. DATA-001 has a
preliminary real pair and pilot pipeline; its complete empirical study remains open.
SIM-001 remains in
progress for accessibility/provenance handoff; SIM-002 remains queued for the faithful
3D evidence replay and bounded local scenarios. A draft isometric overview exists only
in the local unbuilt workspace; it is not the evidence replay or a deployed change.
INFRA-001's periodic
shared-world wiring is merged, and its first manual Actions run published tick 50.
The tick rule remains a labeled placeholder. The enabled Azure for Students subscription now has the
optional Linux F1 ABM API; a two-resource what-if was applied and the health plus
maximum bounded ABM request succeeded. The new dashboard/API wiring is in a feature
PR #10 is merged and its GitHub Pages deployment succeeded. The architecture remains tiered: browser core,
best-effort hosted snapshots, and optional bounded Azure runs. Public-repo Actions
schedules can be disabled after 60 days without repository activity. Synthetic shared
world output is not a thesis finding or validated evolutionary model.

DATA-001 is now IN PROGRESS. A bounded real-data pilot uses Kraken ETH/USDT trades and
Uniswap V2 WETH/USDT swaps. The repository retains the licensed DEX excerpt only; CEX
records and aligned CEX-derived outputs remain private. Minute alignment and optional
Ethereum gas-receipt enrichment are implemented. Azure Blob infrastructure compiles but
has not been deployed because this shell has no active Azure login. The pilot is not
empirical confirmation; account fees, depth, agent latency/capital, a longer predeclared
window, and out-of-sample analysis remain open.

## Historical work note

As of 2026-11-25, active release-candidate manuscript v0.6.0 adds engineering
interpretation and sensitivity to frozen confirmatory evidence v0.5.0. Confirmation
cex-dex-confirm-5b06486d695e (analysis 0.5.0, model 0.4.0) retains 300 seeds and
13,500 runs. Supplementary analysis cex-dex-engineering-9438e194aa7e (analysis
0.6.0) uses 300 disjoint seeds and 40,500 paths; configuration, protocol, results and
export hashes are in the experiment directory and thesis/figures/engineering/.

Under fixed absolute orders, 97.4% of adaptive paths return at least once, 81.9% end
in-band and 31.2% of recovered paths later depart. Shallow-depth amplification
disappears when orders scale with initial reserves and is reduced by panic ablation.
These findings motivate candidate monitoring and stress-test inputs; no empirical or
production threshold is validated. H1 precision, H2 conditional effects and H3
scalar-AR/classification limits remain explicit.

Five existing deterministic mechanism, sweep, stochastic selection, H1c and
confirmatory pipelines were rerun and their numeric artifacts reproduced byte for byte;
nine invariants passed. The supplementary outputs reproduced byte for byte in a second
output root. The bilingual v0.6.0 source snapshot is under thesis/versions/v0.6.0/;
earlier snapshots remain immutable.

THESIS-001 remains IN PROGRESS because representative-agent rules are not heterogeneous
population validation. THESIS-003 and THESIS-004 are DONE for this revision. DATA-001
remains TODO for real-pair data and external validation. SIM-001 is IN PROGRESS;
SIM-002 is TODO and should use the current evidence with its limits. LANG-001 and
CHECK-001 remain DONE based on their historical checks; this release separately
verifies both manuscript PDFs.
