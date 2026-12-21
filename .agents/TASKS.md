# Task ledger

Owner convention: **Ed Calderón (`edcalderon`)** unless an entry names another owner.
Exactly one IN PROGRESS task is marked CURRENT FOCUS. Internal task notes are
maintained in English.

Research framework: the title, question, general objective and OE1–OE6 are fixed by the
approved proposal (`docs/approved-research-framework.md`). Task entries below that use the
H1a/H1b/H1c, Question A/B or OE1–OE4 labels are historical engineering records; they do not
restate the approved framework.

| ID | Owner | Focus | Status | Task folder | Task | Acceptance criteria | Dependencies |
| --- | --- | --- | --- | --- | --- | --- | --- |
| THESIS-001 | edcalderon | — | **IN PROGRESS** | [`tasks/in-progress/THESIS-001/`](tasks/in-progress/THESIS-001/TASK.md) | Build the reproducible CEX/DEX hypothesis MVP for the mechanical H1a/H1b contrasts. | Versioned mechanics and current synthetic findings are documented; close after advisor review of representative-role assumptions and the ODD/model contract. | THESIS-006 model-credibility follow-up; DATA-001 empirical validation remains separate. |
| LANG-001 | edcalderon | — | **DONE** | [`tasks/done/LANG-001/`](tasks/done/LANG-001/TASK.md) | Finish and audit the bilingual web UI and required bilingual final thesis PDF. | App UI supports English and Spanish; both thesis sources and final PDFs are paired and internally consistent; language/version checks, builds, and browser QA are recorded. Internal docs, notebooks, and working assets may remain English-only. | None. |
| THESIS-002 | edcalderon | — | **DONE** | [`tasks/done/THESIS-002/`](tasks/done/THESIS-002/TASK.md) | Preserve the pre-update manuscript source as an immutable version. | Snapshot `thesis/versions/v0.1.1/` and its index exist; the working manuscript is separately identified as v0.2.0. | None. |
| CHECK-001 | edcalderon | — | **DONE** | [`tasks/done/CHECK-001/`](tasks/done/CHECK-001/TASK.md) | Integrate refscan as the first local pre-submission checker for the thesis. | One command scans both LaTeX editions against the locally available cited-source PDFs and writes separate reviewable reports; BibTeX conversion preserves citations; outputs are advisory and ignored by Git. Current coverage gaps are listed in the generated tracker. | None. |
| REPRO-001 | edcalderon | — | **DONE** | [`tasks/done/REPRO-001/`](tasks/done/REPRO-001/TASK.md) | Deliver an anonymous, one-command reproduction bundle for the accepted synthetic evaluation. | A clean source-only copy runs without Git history or network access and matches every pinned deterministic artifact hash across the full evaluation. | THESIS-006 frozen protocols and accepted output manifests. |
| THESIS-003 | edcalderon | — | **DONE** | [`tasks/done/THESIS-003/TASK.md`](tasks/done/THESIS-003/TASK.md) | Reconcile manuscript claims with reproducible outputs and evaluate H1c on held-out configurations. | Active manuscript evidence traces to versioned runs; held-out disagreements and limits are explicit in both editions. | THESIS-001 model contract and the frozen v0.5.0 confirmation artifacts. |
| DATA-001 | edcalderon | — | **PAUSED** | [`tasks/in-progress/DATA-001/`](tasks/in-progress/DATA-001/TASK.md) | Add a bounded empirical validation path after the synthetic MVP. | Data source, licensing, pair identity, timestamps, ingestion, forecast-time inputs, and external-validity limits are documented and reproducible. | Maintainer pause; resume only with explicit authorization. Source rights and a predeclared real pair remain unresolved. |
| SIM-001 | edcalderon | — | **IN PROGRESS** | [`tasks/in-progress/SIM-001/`](tasks/in-progress/SIM-001/TASK.md) | Build a reproducible browser-side simulation playground for inspecting the thesis mechanisms and hypotheses. | Static-hosted UI reproduces bounded deterministic E0/E1/E2 scenarios and serves checksummed bilingual L0/Hyb and H2 mechanism summaries; synthetic scope, model assumptions, run provenance, and limits remain explicit. | THESIS-001 model contract; deeper E3/3D replay and illustrative traces are handed off to SIM-002. |
| SIM-002 | edcalderon | — | **IN PROGRESS** | [`tasks/in-progress/SIM-002/`](tasks/in-progress/SIM-002/TASK.md) | Build an animated 3D findings replay and reproducible sandbox with local saved scenarios. | Bilingual aggregate H1-H3 results, representative/paired replays, local scenario persistence, Canvas 2D fallback, seeded browser/Python parity, and a distinct model 0.4 sandbox are implemented; full assistive-technology/deployment review and measured mobile performance remain open. | SIM-001 browser foundation; current v0.8.12 evidence contract. Shared persistent worlds and evolutionary agents require separate research scope. |
| THESIS-004 | edcalderon | — | **DONE** | [`tasks/done/THESIS-004/TASK.md`](tasks/done/THESIS-004/TASK.md) | Replace generic pending-work language in the final manuscript with precise, findings-led statements. | Audit both language editions; replace vague future-work promises with claims grounded in available findings and specific evidence limits; maintain factual parity. | THESIS-003 evidence reconciliation and the latest versioned experiment outputs. |
| THESIS-005 | edcalderon | — | **DONE** | [`tasks/done/THESIS-005/`](tasks/done/THESIS-005/TASK.md) | Formalize core CPMM mechanics and test a band-aware reduced-map extension under frozen held-out conditions. | Lean CPMM invariants, rational bridge, bounded reduced-map Lyapunov analysis, and first disjoint-seed hybrid comparison are recorded in v0.8.0 with explicit scope limits. | Follow-up open regimes and robustness under THESIS-006; real-market validation under DATA-001. |
| THESIS-006 | edcalderon | **CURRENT FOCUS** | **IN PROGRESS** | [`tasks/in-progress/THESIS-006/`](tasks/in-progress/THESIS-006/TASK.md) | Assess robustness and regime-complete analysis of the hybrid map. | Robustness and held-out prediction checks are reported; complete the deployable-input/state-complete forecast and bounded stability assessment before closing. | Tracked in the consolidated project follow-up [#44](https://github.com/edwardcalderon/Master-s-thesis/issues/44); advisor review through THESIS-001; empirical source rights remain DATA-001. |
| INFRA-001 | edcalderon | — | **IN PROGRESS** | [`tasks/in-progress/INFRA-001/`](tasks/in-progress/INFRA-001/TASK.md) | Keep a browser-local microworld baseline usable without Azure or external services; expose the GitHub-hosted shared snapshot as best-effort; add an independently switchable, bounded Azure compute tier while student credit is active. | Core runs offline and preserves local scenarios; hosted snapshot reports provenance/freshness and falls back cleanly; optional Azure jobs have isolated run IDs, caps, expiry/budget controls, and cannot mutate core/shared state; legacy F1 IaC is replaced before any provisioning. | SIM-002's deferred persistent/evolutionary extension; THESIS-001's reviewed model as the eventual live tick semantics; verify Azure for Students credit/expiry and quota before choosing deployment parameters. |


## Current project status — checked 2026-12-02

### Default-branch baseline

GitHub `main` includes PR #26 and subsequent documentation-only status and THESIS-006
scope updates. The published baseline remains workspace/editorial UI v0.1.14, UI
checkpoint v24, and manuscript v0.8.13. PR #26 integrated the bilingual dashboard; its
Pages deployment and tag release verification passed. The later documentation commits
did not change versioned manuscript or UI sources.

The thesis evidence remains synthetic. The clean reproduction package matches all 50
pinned deterministic artifacts. No synchronized CEX/DEX market evaluation has been
performed. The research site contains bilingual aggregate H1-H3 findings and selected
3D/2D teaching replays; those replays are illustrative, not independent estimates.
The full deployed accessibility review and measured mobile performance remain open.

### Current release candidate

Draft PR #27 proposes UI-only v0.1.15 / checkpoint v25; manuscript v0.8.13 is unchanged.
Its release verification and App CI passed on the last synchronized candidate head; a
later `main` sync requires fresh checks. It remains unmerged, untagged, and undeployed.
Full assistive-technology screen-reader review, post-merge deployed checks, and measured
mobile performance remain open. Do not publish its tag before those release criteria and
review are complete.

Every manuscript/UI release must use pnpm release:patch. Manuscript and UI scopes are
independent; select each changed surface and omit the other only when it is unchanged.
The merged release flow supplies the local and CI checks. The last recorded branch API
check (2026-12-01) reported `main` as unprotected; a repository administrator must enable
branch protection or a ruleset and require the release-verification status check.

### Evidence and active work

REPRO-001 is DONE. THESIS-006 remains the single CURRENT FOCUS: select and freeze a
forecast target/information set or document why one is not defensible, define complete
state and event order, bound stability claims by mode, and obtain advisor review.
DATA-001 is PAUSED at the maintainer's direction; do not request access, collect data,
inspect held-out market outcomes, or run market-validation analyses without explicit
resumption. Rights and a predeclared synchronized market window/estimand remain unresolved.
SIM-001 and SIM-002 remain IN PROGRESS for
deployed accessibility, evidence provenance, and measured mobile performance. INFRA-001
and the App deployment/product work remain IN PROGRESS; a running optional Linux F1 App
Service exists, but no `Microsoft.Compute/virtualMachines` resource was found in the
subscription, so the App MVP VM deployment and its operational checks remain outstanding.

Issue [#44](https://github.com/edwardcalderon/Master-s-thesis/issues/44) is the single consolidated tracker for all remaining work. It superseded
#14, #23, #39 and #42 on 2026-12-17; those are closed and kept as the audit record.
Issue #15 is closed after the v0.8.13 manuscript and reproducibility acceptance passed.
Issues #16, #18, and #22 are closed duplicate trackers with remaining work in #44; issue
#17's App MVP implementation is complete. No real-market performance, deployable forecast,
operational threshold, or persistent/evolutionary-agent result is claimed.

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
