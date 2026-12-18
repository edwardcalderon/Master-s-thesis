# Forecast target and state decision memo

**Status:** Internal decision record; its proposed dual-target follow-up remains a
draft, not a frozen protocol. No new simulations were run, no forecast claim is added,
and no manuscript text is changed by this memo.

**Prepared:** 2026-12-01
**Purpose:** Record what the current code implements and the target decision for the
issue #18 work now continued under #44, before any new fitting or evaluation.

**Tracking update — 2026-12-02:** Issue #18 is closed as a duplicate tracker. The
forecast-target, state-completeness, and stability decisions remain open under the
canonical continuation tracker, issue #23 (superseded on 2026-12-17 by the consolidated tracker, issue #44). The author has directed that both A and B be
evaluated as separate targets. This is not advisor approval: neither target protocol is
frozen, and representative-agent/ODD review remains pending. See
[`FORECAST_PROTOCOL_DUAL_TARGET_DRAFT.md`](FORECAST_PROTOCOL_DUAL_TARGET_DRAFT.md).

## Current evidence boundary

The active H3 evaluation is a recursive reduced-map comparison. The recursive rollout
receives the realized future CEX path, so it evaluates conditional tracking under a
supplied reference path; it does not evaluate a forecast available in real time. The
protocols for the pressure-ratio checks instead place predictors at an observed
recovery landmark and use later outcomes only as targets. Those experiments are
post-hoc diagnostics within the zero-fee simulator, not market forecasts.

In `abm.py`, each run receives a one-time CEX shock at the configured shock tick. The
reference is fixed after that event. A run's noise schedule is generated before the
simulation from `random.Random(seed)` and stored for replay. A forecast must not use the
future entries of that stored schedule as predictors; they are realizations of the
transition noise, not information available at the forecast origin.

## Transition state implied by the implementation

At the end of tick `t`, a state sufficient to reproduce the next transition under the
current rules includes:

| State item | Why it is needed |
| --- | --- |
| Pool reserves `x_t`, `y_t` | Determine pool price and the next swap/arbitrage response. |
| CEX reference price `p^c_t` | Defines tracking error and the arbitrage direction. |
| Agent wallets for noise, trend/panic, and arbitrage roles | Constrain each agent's executable input; orders can be clipped by inventory. |
| Cumulative panic-order count | Enforces the per-run maximum number of panic orders. |
| Whether the one-time LP withdrawal has occurred | Prevents a second withdrawal under the current policy. |
| Tick index and frozen scenario configuration | Determine shock timing, remaining horizon, thresholds, capacities, order sizes, and rule variants. |
| Current in-band streak / recovery eligibility | Required if the forecast target conditions on sustained return or starts after a return event. |

The previous DEX price used by the trend/panic rule is the immediately preceding
end-of-tick pool price; the current reserve pair supplies that value at a forecast
origin. The current code executes orders in the same tick, so there is no pending-order
queue. A later model with execution delay would need an explicit queue in its state.
The LP wallet is needed for full asset accounting, although its balance does not
currently change future agent actions.

Future noise activity and side are random inputs to the transition. A predictive
distribution should integrate over new draws from the declared noise law. Conditioning
on the stored future schedule or on the seed would leak the realization and turn the
evaluation into replay rather than forecasting.

Current within-tick ordering is: (1) apply the configured CEX shock if this is its
scheduled tick; (2) execute scheduled noise order; (3) compute the post-noise DEX return
and execute trend/panic order; (4) evaluate and, if triggered, apply the one-shot
proportional LP withdrawal; (5) compute the pre-arbitrage error and directional input
capacity, then execute bounded arbitrage; (6) record the close and update sustained
return state. A forecast protocol must name whether its origin is before or after each
of these events.

## Candidate targets and current author direction

### A. Five-tick departure after sustained return

- **Origin:** The second consecutive end-of-tick observation inside the band, after the
  configured shock has already occurred.
- **Target:** Indicator for at least one end-of-tick band departure in the following
  five ticks.
- **Information:** The complete end-of-tick state above, scenario settings, and realized
  events up to the origin. Do not include future noise draws. Under the current protocol,
  CEX reference returns are zero after the imposed shock; say explicitly that the target
  is conditional on that model rule.
- **Cohort:** Recovery-eligible paths. Report assigned-path recovery coverage and
  five-tick follow-up coverage alongside conditional scoring.
- **Interpretation:** A synthetic, model-conditional event-risk forecast for a selected
  post-recovery state. It cannot support market or operational forecasts.
- **Trade-off:** Closest to the existing five-tick pressure-ratio target, but still
  conditional on recovery and on the specified noise, agent, and no-future-CEX rules.

### B. One-step error predictive distribution

- **Origin:** Every end-of-tick state after the configured shock.
- **Target:** Predictive distribution of next-tick signed log tracking error, `e_(t+1)`.
- **Information:** Complete state at `t`; future noise is integrated over the model's
  transition distribution. No future CEX innovation exists in the present post-shock
  model. If future CEX moves are introduced, their law must be specified and frozen
  before the evaluation.
- **Scoring:** Use a proper distributional score and calibrated interval coverage, with
  seed-clustered uncertainty and cell-level results. A point predictor alone does not
  represent the stochastic target.
- **Interpretation:** A synthetic one-step predictive distribution under the current
  agent rules. It would be a new estimand and is not comparable to the existing
  conditional H3 score without a separate bridge.
- **Trade-off:** Avoids conditioning on recovery and uses a clear forecast origin, but
  requires a new probabilistic model and evaluation design.

**Author direction recorded 2026-12-02:** retain both A and B, evaluated separately.
The exact origin, scoring, state, baselines, and seed/cell design remain subject to
advisor review and protocol freeze. The implementation stores the sustained-return
landmark as the first close in the qualifying pair; for A, the forecast is made at the
second close, after sustained return is confirmed. The full draft specification is in
[`FORECAST_PROTOCOL_DUAL_TARGET_DRAFT.md`](FORECAST_PROTOCOL_DUAL_TARGET_DRAFT.md).

## Decision required before any run

The advisor should review A and B separately, approve or revise the observation unit
and origin, decide whether the current post-shock constant reference is adequate for
both questions, and review the representative-role/ODD assumptions. This user/author
direction is not evidence that this review occurred. The stability claim should remain
limited to the already analyzed reduced map unless a specific operating mode, reference
state, disturbance set, invariant/equilibrium set, and valid criterion are approved and
checked. This memo makes no new stability assertion.

After that review, freeze a protocol with the approved target set, exact state and
available inputs, event ordering, disjoint selection and confirmation seed/cell split,
baselines, metrics, coverage rules, stopping/exclusion rules, source hashes, and an
independent reproduction. Do not select new seeds here: first reconcile candidate
ranges against all existing manifests. If the advisor rejects one or both targets,
record the decision and do not fit a corresponding map.

## Source identity inspected

| Source | SHA-256 |
| --- | --- |
| `experiments/cex_dex_mvp/abm.py` | `0fd90ab21a7bc6cfce7d7ed371fd3a9b93bf2b88ff1467036175b0e981bbac89` |
| `experiments/cex_dex_mvp/run.py` | `1530471be964587e226d3a995d2bef90f84deef6ace8207b52e65bfca90186a2` |
| `experiments/cex_dex_mvp/abm_config.json` | `9c221ada2b8a2150d238c11d320e34fd3697a6a67d193ab4951b48547b09623f` |
| `experiments/cex_dex_mvp/config.json` | `395f68690c6b8ef704cb357dad40cf3b41fb582c4b6fa880c235bf4fd1da9680` |
| `experiments/cex_dex_mvp/REALIZED_FLOW_PRESSURE_PROTOCOL_0.8.10-r2.md` | `1e3fcda31fe9e0370ee1053ac585968ff80480d08abd8379700af021743bb80f` |

## Bounded no-trade mode audit — 2026-12-02

This is a source-level conditional analysis, not a simulation, a frozen forecast
protocol, or a manuscript result. It narrows what can be said about stability under
the implemented baseline rules.

Assume the one-time CEX shock has already occurred, the reference remains fixed, no
noise order is active, and the current pool error is inside the no-arbitrage band. In
the baseline model, the band is `0.003` log-price units and the adaptive-withdrawal
trigger is `0.02` log-price units. More generally, the argument requires band width
`b` to be below the withdrawal trigger. The relevant physical state is the positive
reserve pair `(x, y)`, fixed reference price `p^c`, and all role-wallet balances. The
LP-withdrawn flag and panic-order count are discrete mode state; they remain unchanged
in this no-event regime.

Define the in-band set in the physical state projection as

`E_b = { (x, y, p^c, wallets) : x > 0, y > 0, p^c > 0, wallets >= 0, |ln(y / (x p^c))| <= b }`.

Inside this set, the pool price does not move between ticks, so the trend/panic
thresholds do not fire. `arbitrage_order` returns no order at or inside the band. If
the adaptive LP has not withdrawn, the error is below its larger trigger; if it has
withdrawn, the one-shot flag prevents a second withdrawal. With no active exogenous
order or new CEX shock, reserves, reference, and wallets therefore remain unchanged:
the continuous physical transition is the identity and its within-mode Jacobian is
`I`. Its spectral radius is one, so this mode is neutral rather than contractive: it
does not imply convergence toward a point. The tick and in-band bookkeeping counters
still advance, so this is an invariant set for the physical-state projection, not a
fixed point of the complete logged state.

The invariance depends on the zero-disturbance assumptions. A later noise order or CEX
shock can move the system out of the set. This calculation does not prove global
recovery into the band, persistence under stochastic order flow, or stability of the
full hybrid simulator. In particular, it supplies no stochastic-stability claim and
does not select either forecast target above. No new run or manuscript edit was made;
advisor review remains required before freezing a forecast evaluation.

The SHA-256 values for `abm.py`, `run.py`, and `abm_config.json` are recorded in the
source-identity table above. The code implements the one-time shock, noise action,
trend/panic thresholds, withdrawal trigger, and arbitrage band checks in
`run_condition` and `arbitrage_order`.

## Source transition consistency audit — 2026-12-02

The forecast draft was checked against the current implementation without inspecting
trajectory outputs. `make_noise_schedule` in `abm.py` draws activity and side once per
tick; its declared model law is inactive with probability `1-p`, buy-X with `p/2`, and
sell-X with `p/2`. `run_condition` initializes and carries reserves, role wallets,
the panic count, the one-shot LP flag, tick, reference, and in-band streak. Its loop
applies the shock, noise, trend/panic, possible proportional withdrawal, bounded
arbitrage, close recording, and streak update in the order stated in the draft.
`previous_dex_price` is the prior close and equals the current reserve-implied price at
an end-of-tick origin. No delayed-order queue or additional random draw appears in the
reviewed transition path. The arbitrage direction and capacity calculation agree with
`arbitrage_order` and `capacity_fraction_for_input_limit`.

One implementation constraint is now explicit in the draft: the current runner has no
standalone transition-from-state function. A future branch enumerator must establish
pathwise parity with the existing runner before it is used. The branch probabilities
are exact for the declared independent-noise model law, not a claim about the
deterministic PRNG stream or real-market randomness. This source audit found no mismatch
requiring a change to the proposed state or event order. It does not constitute advisor
review, protocol approval, or a protocol freeze. No code, results, manuscript, or
release artifact changed; no run or seed allocation was made. The author's “use both”
direction remains a choice of two separate targets, not evidence that the ODD review
has occurred. DATA-001 remains paused.
