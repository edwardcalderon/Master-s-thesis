# Forecast target and state decision memo

**Status:** Internal discussion draft; not a frozen protocol. No new simulations were
run, no forecast claim is added, and no manuscript text is changed by this memo.

**Prepared:** 2026-12-01
**Purpose:** Make the remaining forecast-target choices in canonical follow-up issue #23
explicit before any new fitting or evaluation. This memo describes what the current code
implements and presents two candidate targets for advisor review.

**Tracking update — 2026-12-02:** Issue #18 is closed as a duplicate tracker. The
forecast-target, state-completeness, and stability decisions in this draft remain open
under the canonical continuation tracker, issue #23. Neither candidate target has been
selected or frozen.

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

## Candidate targets for advisor decision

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

## Decision required before any run

The advisor should select or reject A and B, approve the observation unit and origin,
decide whether the current post-shock constant reference is adequate for the question,
and review the representative-role/ODD assumptions. The stability claim should remain
limited to the already analyzed reduced map unless a specific operating mode, reference
state, disturbance set, invariant/equilibrium set, and valid criterion are approved and
checked. This memo makes no new stability assertion.

After that review, freeze a protocol with the selected target, exact state and available
inputs, event ordering, disjoint selection and confirmation seed/cell split, baselines,
metrics, coverage rules, stopping/exclusion rules, source hashes, and an independent
reproduction. Do not select new seeds here: first reconcile candidate ranges against all
existing manifests. If the advisor finds neither target defensible, document the
forecasting limitation and do not fit another map.

## Source identity inspected

Rechecked against the current local `main` baseline, commit
`9e242833bd9e0942e7bede88a9bc9d914e9573ac`, on 2026-12-01. All three hashes below
match the checked-out files. The transition order and state inventory above match
`run_condition`; this is a source audit only, not a new simulation or protocol freeze.

| Source | SHA-256 |
| --- | --- |
| `experiments/cex_dex_mvp/abm.py` | `0fd90ab21a7bc6cfce7d7ed371fd3a9b93bf2b88ff1467036175b0e981bbac89` |
| `experiments/cex_dex_mvp/config.json` | `395f68690c6b8ef704cb357dad40cf3b41fb582c4b6fa880c235bf4fd1da9680` |
| `experiments/cex_dex_mvp/REALIZED_FLOW_PRESSURE_PROTOCOL_0.8.10-r2.md` | `1e3fcda31fe9e0370ee1053ac585968ff80480d08abd8379700af021743bb80f` |
