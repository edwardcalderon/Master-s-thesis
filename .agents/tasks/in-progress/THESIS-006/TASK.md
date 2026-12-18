# THESIS-006 — Robustness and regime-complete analysis of the hybrid map

- **Owner:** `edcalderon`
- **Status:** IN PROGRESS — advisor response on the two author-proposed targets and representative-agent/ODD assumptions is still pending.
- **Created:** 2026-11-26
- **Updated:** 2026-12-02; active published manuscript v0.8.14.
- **Focus:** CURRENT FOCUS
- **Scope:** Follow up the completed first hybrid comparison in THESIS-005 and the exploratory H2 mechanism pilot reported in manuscript v0.8.4 and the subsequent v0.8.11 source audit.
- **GitHub tracking:** consolidated tracker [#44 — remaining work: thesis validation, App operations, evidence site and governance](https://github.com/edwardcalderon/Master-s-thesis/issues/44), which superseded #23 and #14 (both closed and kept as the audit record) on 2026-12-17. Issue #18 is closed as a duplicate tracker; its forecast/state/stability work remains in #44, section 2. Issue #15 is closed after the v0.8.13 manuscript and reproducibility acceptance audit. Issue #12 is historical tracking.

## Goal

Determine whether the band-aware reduced map remains informative across more realistic
operating regimes and whether any stability statement can be justified for a more
complete hybrid representation. Preserve v0.8.4 as the frozen assessment baseline,
v0.8.3 as the prior assessment snapshot, and v0.8.0 as the historical first hybrid-map
comparison; the active published bilingual manuscript is v0.8.14. No extension may
overwrite those assessment artifacts.

The approved main question evaluates tracking-error trajectories over the tested
capacity/depth grid. It does not claim regime-classification accuracy. The v0.8.4 H2
replay reuses existing seeds. It finds shallow E1 later departures only in panic-enabled
paths, recurrent E3 departures with and without panic, and a substantial reduction in the
post-recovery contrast under a fixed-initial-reserve capacity control. That control covers
one shallow depth and conditions the area outcome on recovery; it does not resolve the
full withdrawal-depth-capacity interaction. Any follow-up must predeclare its estimand
and use realized, directional flow and active reserves if testing an event-level
pressure-to-capacity diagnostic.

## Acceptance criteria

- Freeze a new model/protocol version before fitting or evaluating a trajectory-prediction
  candidate. Represent capacity binding and LP-withdrawal modes explicitly, and state
  which state/event variables are needed for a Markov-complete transition.
- Compare the new candidate with L0, the existing Hyb model, and simple predictive
  baselines on fresh selection seeds and disjoint held-out seeds, shocks, depths, and
  operating conditions. Report paired seed-level effects, uncertainty, and cell-level
  results; do not rely on an aggregate gain alone.
- A post-hoc shallow-depth fixed-capacity pilot is complete in v0.8.4. If H2 is extended,
  predeclare a factorial or otherwise identifying design that varies withdrawal,
  arbitrage capacity, depth, order scaling and panic behavior independently enough to
  estimate their interactions. Do not treat the pilot as a general causal decomposition:
  it covers one depth and recovered-path coverage differs between cap modes.
- Separate conditional price-error tracking with a supplied CEX path from forecasts
  using only information available at the forecast origin. Evaluate flow pressure with
  no future stochastic-flow realization as an input; document target timing and any
  oracle inputs explicitly.
- For any stability analysis, define the reference state, operating mode, disturbance
  assumptions, and equilibrium or invariant set first. Derive and check mode-specific
  Jacobians and a candidate Lyapunov or stochastic-stability criterion, or document
  why the available model does not support one. Do not extend the reduced-map result to
  the full stochastic simulator without a valid argument.
- Check sensitivity to band width, capacity, liquidity depth, order-to-reserve scale,
  random-flow strength, and seed range. Preserve configurations, code/source hashes,
  outputs, and a second-run reproduction check.
- Extend the English and Spanish methodology, results, conclusions, figures, glossary,
  and versioned snapshot only after the next protocol and findings are fixed. State
  synthetic scope and market-validation limits in both editions.
- Review representative-agent rules and the ODD contract with the advisor. Any decision
  to add heterogeneous agents becomes an explicit model/version change. Keep real-pair
  data acquisition, rights, and external validation under DATA-001.

## Open questions to resolve before the next run

- Which capacities and LP-withdrawal events define the regime boundaries, and how are
  transitions ordered when several limits bind in one tick?
- Which predictive baselines are meaningful when the future CEX path is unknown?
- Is the target a deterministic conditional response, an expected stochastic outcome,
  or a predictive distribution? Pick one primary estimand before selecting metrics.
- Is there a defensible equilibrium/invariant set for the full stochastic or hybrid
  state, or should analysis remain restricted to local mode maps?
- Does the advisor consider the current representative roles adequate for the thesis,
  or should a heterogeneous-agent extension be part of the research question?

## Dependencies and limits

- THESIS-005 completed the exact CPMM mechanism proofs, finite-grid rational bridge,
  bounded reduced-map Lyapunov analysis, and first held-out band-aware comparison.
- DATA-001 remains the separate real-market data and rights gate.
- SIM-001 remains responsible for browser evidence and accessibility handoff; SIM-002
  remains the separate 3D replay/sandbox task.
- The shared persistent/evolutionary world is explicitly deferred from the current
  thesis and the former #14 acceptance scope (now #44, section 6); it is outside this task. Reopening it requires a
  distinct model, hypotheses, data/state retention design, research scope, and advisor
  approval.

## Next action

Review the open estimand, inputs, and operating-mode questions with the advisor. The
v0.8.4 pilot is complete; next, freeze a factorial or model-extension protocol before
implementing the broader robustness study.


## Current status — 2026-12-01

Completed for the frozen synthetic scope:

- The THESIS-006 factorial covers 576 cells and 300 fresh paired confirmation seeds
  (172,800 paths); 206 cells have less than 95% recovery-with-follow-up coverage,
  which is reported with denominators.
- The separate flow/withdrawal sweep covers 432 cells and 300 fresh confirmation
  seeds (129,600 paths), with its independent numeric rerun preserved.
- Configured pressure-ratio and realized-flow pressure-ratio checks use held-out cells
  and fresh seeds. Neither feature improves the additive raw-input baseline in
  log-loss. They remain synthetic, post-hoc diagnostics, not deployable forecasts.
- `thesis/reproducibility/anonymous-v0.8.12/` is the current pinned one-command
  reproduction package. After the PR #19 corrections, two documented clean source-only
  archive runs matched all 50 accepted deterministic artifact hashes and each other. A
  third independent audit from a fresh `git archive` on 2026-12-01 also matched all 50
  hashes. The package's source-integrity verifier passes from the clean archive.
- The active English and Spanish results now apply the same stability boundary to H3:
  the reduced-map comparison is a predictive-surrogate diagnostic, not a Lyapunov
  certificate, a local-stability result for the piecewise map, or a stochastic-stability
  result for the full simulator. Both editions separately state that recursive evaluation
  receives the realized future CEX path and is not a real-time forecast test. The current
  English and Spanish PDFs compiled on 2026-12-01; bilingual question/abstract layout
  checks passed.

Still open: define a state-complete forecast target using only information available
when a forecast is made; bound stability statements to explicitly defined operating
regimes; review the representative-role/ODD contract with the advisor; and keep any
rights-cleared market validation under DATA-001. These gaps do not justify a new model
extension or predictive/stability claim until a protocol is frozen and evaluated.

## Forecast target decision memo — 2026-12-01

Added [`FORECAST_DECISION_MEMO.md`](FORECAST_DECISION_MEMO.md), an internal pre-run
discussion draft derived from the current ABM transition code and the pinned r2
pressure protocol. It records the event order and state required by the implemented
rules, explains why replay seeds/future noise cannot be predictors, and sets out two
distinct target choices: five-tick departure after sustained return, or a one-step
tracking-error predictive distribution. Neither is selected or frozen. The memo keeps
the current H3 claim bounded as conditional tracking with a realized future CEX path and
does not add a stability claim.

No run, fit, seed selection, or manuscript change was made. Advisor review is still
required to select/reject the target and review the ODD assumptions before the protocol
and seed split can be frozen. The external data-rights gate remains separate under
DATA-001. A status note was added to [issue #18](https://github.com/edwardcalderon/Master-s-thesis/issues/18#issuecomment-7316928383) before it was consolidated. Issue #18 is now closed as a tracker; its unresolved target-selection, state-completeness, stability, and advisor-review work remains open under [issue #23](https://github.com/edwardcalderon/Master-s-thesis/issues/23).

## Bounded no-trade mode audit — 2026-12-02

A source-level analysis is recorded in [`FORECAST_DECISION_MEMO.md`](FORECAST_DECISION_MEMO.md).
For the baseline model after its one-time shock, with no active noise order and a fixed
CEX reference, the physical-state projection of the in-band no-trade regime is
conditionally invariant when the band is below the LP-withdrawal trigger. In that
mode the continuous transition is the identity (`J = I`, spectral radius 1), so the
mode is neutral rather than contractive. Tick and in-band counters still advance; this
is not a fixed point of the full logged state. The result does not establish global
recovery or stochastic stability and is not a manuscript finding.

No fitting, seed selection, simulation, or manuscript change was made. Advisor review
is still required before selecting a forecast target or freezing any new evaluation.
DATA-001 remains paused; market-data work remains separate and unauthorized.

## Dual-target author direction — 2026-12-02

The author selected both forecast questions for separate evaluation: (A) five-tick
departure risk after the second close confirming sustained return, and (B) a one-step
predictive distribution for signed tracking error from each post-shock close. The
specification is recorded in
[`FORECAST_PROTOCOL_DUAL_TARGET_DRAFT.md`](FORECAST_PROTOCOL_DUAL_TARGET_DRAFT.md),
with the rationale and prior options in
[`FORECAST_DECISION_MEMO.md`](FORECAST_DECISION_MEMO.md).

This records the author's direction only; it does not assert advisor approval or freeze
the protocol. Advisor review of both targets, forecast origins, the fixed post-shock
reference, and representative-agent/ODD assumptions remains required. No model was
fitted; no simulation or seed allocation was performed; no manuscript or release files
were changed. A first-pass inventory is in
[`SEED_MANIFEST_AUDIT_2026-12-02.md`](SEED_MANIFEST_AUDIT_2026-12-02.md); it is not yet a
complete audit of temporary/external copies or previously inspected condition cells.
The factor scan shows prior studies already cover the common shock/depth combinations;
a cell split in the old 576-cell grid alone is not an unexamined regime holdout. The
remaining inventory and advisor review must precede any seed allocation. DATA-001
remains paused.

## Source transition consistency audit — 2026-12-02

Checked the proposed dual-target state, noise branches, and event order against
`make_noise_schedule`, `run_condition`, `capacity_fraction_for_input_limit`, and
`arbitrage_order`. The listed state and six-step order match the current model. The
current runner has no standalone transition-from-state function, so a future exact
branch evaluator must first expose or reproduce one-tick transitions and establish
pathwise parity with the current runner. This is a documented implementation
prerequisite, not authorization to implement, fit, or run it. “Use both” means retain
targets A and B as separate proposals; advisor review of both and the representative
agent/ODD contract is still unconfirmed. No results or manuscript claims changed;
DATA-001 remains paused.

## Local seed-column recheck — 2026-12-02

The current local `experiments/cex_dex_mvp/output/` snapshot contains 181 CSV/CSV.GZ
files; 73 expose a numeric `seed` column, covering 3,900 distinct IDs. All IDs fall
inside the already documented ranges; none appear in 60,000–60,399 or 80,000–80,399 in
these exports. The scan read seed values only, not metrics or trajectory outcomes. The
run-output CSVs are not tracked in Git, so this is a local snapshot, not a complete
repository-history or external-archive reconciliation. The seed/cell audit remains
first-pass; advisor approval of both targets and the representative-agent/ODD
assumptions remains pending. No seed allocation, protocol freeze, or run is authorized
by this inventory. DATA-001 remains paused.

### Same-path fixture clarification — 2026-12-02

The current tracked H2 engineering fixture is a valid gzip CSV (blob
`ca0d9568c7581c04a5ed30543bde12e954264c67`) with 40,500 rows and seeds 2,000–2,299;
those IDs are already in the local output snapshot. A distinct 9,061-byte historical
blob at the same path is not decodable as standard gzip/zlib/bzip2/xz or UTF-8 CSV, so
its seed IDs remain unknown and outside the readable-ID count. This clarifies the prior
opaque-blob note without changing the 3,900 readable-ID union or authorizing allocation.
No metrics or trajectory outcomes were inspected. External archives and advisor review
remain unresolved.

### Workspace-only seed-range reconciliation — 2026-12-02

The 1,400 seed IDs present in the local outputs but absent from all readable tracked
synthetic CSV blobs fall in `0–299`, `1,000–1,299`, `4,000–4,299`, `5,000–5,099`, and
`83,000–83,399`. Each range is already marked used/excluded or failed/provisional in the
inventory. No workspace-only IDs form an unassigned candidate range. This remains a
local-output inventory; external copies and cell exposure are still unaudited, and no
new allocation or run is authorized.

The current tracked synthetic artifact scan found 2,500 distinct IDs across 21
seed-bearing CSV content blobs; all were already present in the local output scan.
The readable tracked/local-output union remains at 3,900 unique IDs. A scan of locally
reachable Git history found one additional 9,061-byte `.csv.gz` blob under the v0.8.12
snapshot whose bytes do not have the gzip signature; it was left unparsed, so its seed
IDs are unknown. Tracked blobs were deduplicated by content and empirical-pilot files
were excluded. At this stage of the first pass, other local refs and retained external
copies remained unaudited. No outcomes were inspected; cell exposure and advisor review
remain open. Subsequent local-ref and retained-copy checks are recorded below.

## Retained reproduction-copy seed audit — 2026-12-02

Two retained v0.8.13 clean-archive reproduction output trees under `/tmp` were
reconciled against the current local output snapshot. Each had 59 CSV/CSV.GZ files,
including 19 with numeric `seed` fields, and each had the same 2,800 distinct IDs.
Both sets are subsets of the current 3,900-ID workspace set and add no new seeds; the
current snapshot contains 1,100 IDs absent from each copy. The scan extracted seed
values only and did not inspect metric or trajectory outcomes. This closes the check for
those two retained copies, not for every external archive or previously inspected
factor cell. No new range, split, protocol, or simulation was selected. Advisor review
of targets A and B and the representative-agent/ODD assumptions remains pending;
DATA-001 remains paused.

### Third retained reproduction tree — 2026-12-02

The additional `/tmp/issue15-reproduction-output-8b7b561/` tree was checked with the
same seed-column-only method. It also contains 59 CSV/CSV.GZ files, 19 seed-bearing
files, and the same 2,800 IDs as the two previously audited copies; it adds no IDs to
the 3,900-ID workspace inventory. No outcomes or metrics were read. This resolves the
seed comparison for the three retained local copies found, but not other external
archives or previously inspected operating-condition cells. Advisor review remains
pending, and no seed allocation, protocol freeze, or run is authorized.

## Dual-target draft consistency review — 2026-12-02

The advisor-review draft was checked against the active `abm.py` transition. Its
forecast-origin convention matches the event order: the origin is an end-of-tick close,
so the next transition begins with noise and the remaining agent rules. Target A
correctly separates the second close that confirms sustained return from the runner's
stored first-close landmark; it requires five complete follow-up closes and uses the
same strict outside-band threshold implied by the runner's `band + 1e-12` in-band test.
Target B's stated origins end at tick 19 for a 20-tick horizon, leaving one next close.
The three noise branches collapse the runner's independent activation/side draws into
inactive, buy-X, and sell-X probabilities, without conditioning on the stored seed or
future schedule. A and B also retain separate outcomes, eligible populations, scores,
and seed-clustered uncertainty.

This source and specification consistency check found no internal timing mismatch to
correct. It does not review or approve the proposed predictor family, score hierarchy,
operating-condition holdouts, seed split, or representative-agent/ODD assumptions. The
advisor's response remains pending; no protocol freeze, fitting, seed allocation, or
THESIS-006 forecast evaluation was made. The deterministic and seeded parity commands
run for UI/software validation only; no THESIS-006 trajectory-result tables were
inspected. No manuscript change or release was made.

## v0.8.14 tag reproduction recheck — 2026-12-02

A fresh source-only archive was extracted from tag `manuscript-v0.8.14` at commit
`aeb17abc91e645de6d4bbe51eb9dc6f00bfd14f7`. The bundled anonymous evaluation package
completed with Python 3.12.3 and R 4.3.3; source-integrity checks passed and all 50
deterministic output artifacts matched their pinned SHA-256 references. Outputs and the
reproduction report are under `/tmp/thesis-v0.8.14-reproduction-audit/`; no repository
files changed. This reruns the accepted evaluation package from the latest manuscript
tag. It does not select seeds, freeze or extend the THESIS-006 protocol, or add new
evidence. Advisor review remains pending; DATA-001 remains paused.
