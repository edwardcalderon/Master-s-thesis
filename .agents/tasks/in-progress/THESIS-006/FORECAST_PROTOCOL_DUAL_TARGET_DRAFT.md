# THESIS-006 dual-target forecast protocol — advisor-review draft

**Status:** DRAFT. This is not an approved or frozen protocol. No fitting, simulation,
seed allocation, result inspection, or manuscript change is authorized by this draft.

**Prepared:** 2026-12-02  
**Author direction:** Evaluate both proposed targets as separate analyses. This records
the author's choice; it is not evidence that an advisor reviewed or approved either
target or the representative-agent/ODD assumptions.

## Purpose and scope

Specify two distinct forecast questions for the current synthetic CEX/DEX model before
any new run. The study remains conditional on model 0.4.0, its zero-fee assumptions,
representative agent rules, one-time CEX shock, 20-tick horizon, and current event order.
The CEX reference is fixed after the configured shock. These forecasts concern the
simulator's transition law; they are not real-market forecasts or validation.

The existing reduced maps L0 and Hyb were developed for conditional tracking-error
rollouts. They are not Markov-complete: they do not explicitly carry wallet limits,
capacity-binding mode, LP-withdrawal status, or panic-order availability. They may be
included as reduced-map comparators only with forecast-time inputs and selection-only
probability calibration. If a valid forecast-only implementation cannot be specified,
report that limitation rather than label a conditional replay as a forecast.

## Shared forecast information and transition law

Each forecast uses only the state and scenario information observable at its origin:

- pool reserves `x_t`, `y_t`, and CEX reference price `p^c_t`;
- the X/Y balances of the noise, trend/panic, arbitrage, and LP wallets;
- the cumulative panic-order count and the one-shot LP-withdrawal flag;
- tick, fixed scenario configuration, shock status, and the current consecutive
  in-band count;
- the last observed tick's signed flow/order summary and whether it was capacity- or
  inventory-limited. These are available past observations, not future predictors.
- capacity fraction and basis, band, depth, order-scaling, panic, and LP policy settings.

The previous DEX close needed by the trend rule is the current pool price at the
end-of-tick forecast origin and is computable from `x_t`, `y_t`. No stored future noise
schedule, seed, or future realized order is an input. Under the current configuration,
the post-shock reference return is known to be zero.

For predictive integration, freeze the next-tick noise law as three branches:
inactive with probability `1-p`, active buy-X with probability `p/2`, and active sell-X
with probability `p/2`, where `p` is the configured activity probability. Conditional
on one of those branches, the implemented trend/panic, withdrawal, and bounded-arbitrage
rules are deterministic. Treat the model's noise law as independent across future
ticks; do not condition on the PRNG stream used to generate a realized path.

**Implementation prerequisite:** the current `run_condition` implements a complete
path in one imperative loop; there is no reusable one-tick transition function that
accepts an arbitrary forecast-origin state and a noise branch. After advisor review
and protocol freeze, implementation must expose or reproduce that transition as a
single-step operation and establish pathwise parity with the existing runner before
using it for branch enumeration. This is a design requirement only; it does not
authorize implementation, fitting, or new runs now.

The code's event order is: apply the scheduled CEX shock; execute noise; evaluate and
execute trend/panic; apply at most one triggered proportional LP withdrawal; compute
the pre-arbitrage error and active capacity; execute bounded arbitrage; record the close
and update the in-band streak. Forecast origin is always an end-of-tick close, after all
these events.

## Proposed predictor and mechanism reference

For advisor review, the draft predictor is state-aware but deliberately modest:

- **A:** a regularized logistic model for the five-tick departure indicator.
- **B:** regularized quantile regression for next-close signed error at quantiles
  0.025, 0.10, 0.25, 0.50, 0.75, 0.90, and 0.975; apply a predeclared monotone
  rearrangement if fitted quantiles cross.
- Both use the shared end-of-tick state above, fixed scenario parameters, recent
  observed signed flow/order information, and explicit indicators for the last observed
  capacity-binding or inventory-limited event, LP-withdrawal status, and panic orders
  remaining. Numeric transformations, standardization, regularization selection, and
  any probability calibration must be fixed using development data only. No future
  noise draw, future order, or seed identifier may enter the features.

The exact finite-branch forecasts described under A and B are a separate
mechanism-implied reference under the known simulator. They are useful for checking
whether the fitted predictor and L0/Hyb approximate the declared model law. Because the
evaluation outcomes are generated by this same synthetic mechanism, even strong
agreement does not validate an empirical market forecast or establish an advantage in
real markets. The advisor may reject this candidate family or require a simpler one;
no candidate architecture is frozen by this draft.

## Target A — five-tick departure risk after sustained return

- **Origin:** the second consecutive end-of-tick close inside the configured band,
  after the shock. The current simulator stores `sustained_return_tick` as the first
  close in that pair; the forecast origin is one tick later. This distinction must be
  preserved in extraction and reporting.
- **Outcome:** whether at least one of the next five end-of-tick errors satisfies
  `abs(e) > band + 1e-12`, matching the simulator's sustained-in-band tolerance.
- **Eligibility:** use the first sustained-return event per path. Include a path only
  when all five follow-up closes fit within the 20-tick horizon. Report the count of
  assigned paths, return-eligible paths, and paths with complete follow-up for every
  cell; show conditional performance beside that coverage.
- **Forecast:** compute the model-implied event probability by enumerating the
  `3^5 = 243` future noise-branch sequences from the complete origin state and applying
  the frozen transition rules. This is an exact probability under the specified
  synthetic transition law, not an empirical risk estimate.
- **Scores:** Brier score is primary; log loss and calibration by predeclared probability
  bins are secondary. Also report the event prevalence and a selection-only prevalence
  baseline. L0/Hyb event probabilities, if included, must be produced by a forecast-only
  five-step rollout and a calibration procedure fitted solely on selection data.

## Target B — one-step distribution of signed tracking error

- **Origin:** every post-shock end-of-tick state with a next tick inside the horizon
  (ticks from the shock close through tick 19 when the horizon is 20).
- **Outcome:** the signed log tracking error `e_(t+1)` at the next end-of-tick close.
- **Forecast:** enumerate the three next-noise branches from the complete state and
  apply the deterministic within-tick rules. This gives the model-implied discrete
  predictive distribution for `e_(t+1)` under the frozen model law.
- **Scores:** Weighted Interval Score (WIS) is primary, using the median and central
  50%, 80%, and 95% intervals from the prespecified quantile grid. Report each interval's
  empirical coverage and mean width separately. CRPS may be secondary for forecasts
  with a fully specified CDF. Compare with persistence (`e_(t+1) = e_t`), scalar AR(1),
  L0, and Hyb. Any distribution around point forecasts must be calibrated from selection
  residuals only; freeze the residual pooling rule and interval convention before
  confirmation.

## Comparison and inference rules

Keep A and B as separate estimands with separate eligible populations, predictions,
metrics, and conclusions. Do not pool their observations. Forecast origins within one
trajectory are repeated measures: calculate path-level summaries first and cluster
uncertainty at the independent seed level. For paired scenario contrasts, preserve the
same seed-level noise law across matched cells and report paired effects, uncertainty,
denominators, and cell-level results. Do not treat ticks, branches, or cells sharing a
seed as independent replicates.

Freeze a new model/protocol identifier, candidate specification, baselines, metrics,
calibration, inclusion/exclusion rules, and full configuration grid before fitting or
confirmation. Use separate development and confirmation seeds, and hold out shock,
depth, and operating-condition combinations from selection. The first-pass range
inventory is in [`SEED_MANIFEST_AUDIT_2026-12-02.md`](SEED_MANIFEST_AUDIT_2026-12-02.md);
it confirms that accepted, failed, provisional, replay, and development ranges all need
explicit handling. That inventory is not yet exhaustive for external/temporary copies
or previously inspected factor cells. Existing studies already represent many of the
baseline shock/depth combinations; a split inside the prior 576-cell grid alone would
not establish an unexamined operating-condition holdout. Do not select or run new seed
ranges or claim unseen-regime generalization until those checks and advisor review are
complete.

The proposed fitted candidate must explicitly represent capacity binding and available
arbitrage inventory, the one-shot LP withdrawal mode, panic-order availability, and the
current operating configuration. Compare it to the exact model-law reference, L0, Hyb,
persistence, and scalar AR(1) only on identical forecast origins and only with inputs
available at those origins. L0/Hyb and point baselines require selection-only
calibration to produce probabilities or distributions. Report when a legacy comparator
cannot represent a mode or produce the required forecast distribution.

## Advisor review required before protocol freeze

Review and record the advisor's response to each item before implementation or any new
run:

1. Approve, revise, or reject each target separately, including the second-close origin
   and five-tick follow-up for A and the post-shock end-of-tick origin for B.
2. Review the representative-agent policies and ODD contract, including the noise,
   trend/panic, liquidity-provider, and arbitrage roles and their within-tick order.
3. Confirm whether the fixed post-shock CEX reference makes both targets useful for the
   thesis, and whether the model-implied exact transition distribution is an appropriate
   reference rather than market evidence.
4. Approve the candidate family, baselines, probability calibration, score definitions,
   coverage reporting, operating-condition holdouts, and uncertainty unit.
5. Review the complete seed/manifest audit and approve the disjoint selection and
   confirmation allocation before it is frozen.
6. Decide whether any resulting work belongs in the thesis or should remain a bounded
   exploratory appendix. Any manuscript change follows only after the protocol is
   frozen and the evidence passes its independent reproduction check.

No advisor review or approval is recorded here. A user/author preference to evaluate
both targets does not waive any item above.

## Boundaries that remain in force

- The existing no-trade analysis is a conditional invariant-set result for the physical
  state projection with identity Jacobian (`J = I`), hence neutral, not contractive. It
  is not a global or stochastic stability result. Keep that analysis separate from
  forecast performance.
- DATA-001 market-data work remains paused. This protocol uses only the synthetic model
  and authorizes no rights request, market-data collection, or market-outcome analysis.
- No manuscript, abstract, PDF, UI version, release tag, or thesis claim changes until
  advisor review, protocol freeze, accepted results, and reproduction are complete.

## Source basis checked

The source-level basis is the existing model 0.4.0 implementation and the frozen
THESIS-006 factorial 0.8.6-r1. Before a protocol is frozen, recalculate and pin source
hashes for the exact model, runner, configuration, transition wrapper, and analysis
code. Current hash values in `FORECAST_DECISION_MEMO.md` are observations of the current
checkout, not a new frozen protocol.
