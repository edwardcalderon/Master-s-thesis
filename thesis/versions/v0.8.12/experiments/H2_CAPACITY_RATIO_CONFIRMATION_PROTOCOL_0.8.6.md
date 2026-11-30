# H2 pressure-ratio mechanism replication, protocol 0.8.6-r1

Status: frozen on 2026-11-27 before running seeds 3000--3299. This is a prospective, independent-seed replication of a narrow prediction derived after inspecting the earlier runs; it is not a preregistered test of a hypothesis formulated before the thesis experiments. It does not replace the broader factorial design.

## Question and scope

At the shallow depth and fixed initial-reserve arbitrage cap used in the prior diagnostic, does the no-panic E3 configuration continue to show a low rate of later departures after sustained return when evaluated on new seed streams? The active-panic arm is retained as a paired descriptive mechanism comparison.

This tests only one depth, one capacity fraction, fixed absolute noise/trend orders, one withdrawal threshold, and the three previously used shocks. It does not separate capacity from depth, validate the configured pressure ratio as a universal threshold, or establish a market effect.

## Frozen design

- Model and horizon: active `abm_config.json`, 20 event ticks, two consecutive end-of-tick observations inside the band define sustained return.
- Condition: E3 threshold withdrawal with high arbitrage capacity (`0.03`). The withdrawal rule remains the configured one-time intervention.
- Depth: 0.5 times initial reserves.
- Orders: fixed absolute order sizes.
- Capacity: fixed at 3% of the initial input reserve, capped by the active input reserve.
- Shocks: log returns -0.05, -0.10 and -0.20.
- Seeds: 3000--3299, 300 independent seed streams per shock. These do not overlap the exploration, original confirmation, or earlier engineering/replay seed ranges.
- Arms: panic active and panic disabled. Both arms for a seed use the same pre-generated noise schedule. No other parameter changes between arms.
- Total: 1,800 paths, 900 per arm.

## Outcomes and decision rule

A path has a later departure if, after the second consecutive in-band observation confirming sustained return, it has at least one contiguous episode of end-of-tick observations outside the band. A path without confirmed return or post-confirmation follow-up is not eligible for the conditional departure denominator; its recovery coverage is reported, and its all-path departure indicator is zero. Episode counts, episode alignment with the configured panic tick, and multiple-episode paths are secondary descriptive outcomes.

The primary outcome is the no-panic arm's conditional share of paths with any later departure, separately for each shock cell. Report both the conditional rate among recovered paths with follow-up and the joint rate among all 300 assigned paths. Report recovery coverage beside these rates. Use Wilson confidence intervals with Bonferroni adjustment across the three shock cells (simultaneous 95% coverage). The narrow mechanism prediction is supported for this design only if all three cells have at least 95% recovery-with-follow-up coverage and each adjusted upper confidence bound for the conditional departure rate is at most 5%. Otherwise, report the result as not confirmed. This criterion is a study decision boundary, not an operational market threshold.

The sample size is fixed at 300 seeds per cell to match the earlier cell size and to distinguish a near-zero departure pattern from the previously observed high shallow-cell rates. It is not a claim of high precision for rare events; the interval bounds must accompany the point estimates. No p-value, causal attribution, or market-level generalization is planned.

## Execution and integrity

Before execution, record hashes for this protocol, the configuration, model inputs, and runner sources. Generate the order schedule once per seed and reuse it for both arms. Do not inspect interim outcome summaries or stop early. If an implementation defect requires a code or protocol change after execution starts, assign a new protocol revision and use a fresh, non-overlapping seed range.

Export one row per path, a cell summary, and a manifest with hashes, seed range, run count, recovery coverage, and the prespecified decision. Preserve outputs with the manuscript artifacts. The simulation is synthetic and zero-fee; synchronized market data, trading costs, latency, finite-capital constraints, competing arbitrageurs, and external validation remain out of scope.
