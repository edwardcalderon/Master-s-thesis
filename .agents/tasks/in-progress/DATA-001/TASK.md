# DATA-001 — Bounded empirical validation path

- **Owner:** `edcalderon`
- **Status:** IN PROGRESS
- **Goal:** Validate selected v0.8.0 model findings and v0.6.0 monitoring/order-scaling requirements on one predeclared real CEX/DEX pair after access and data rights are established.

## Acceptance criteria

- Document source licensing, trading-pair identity, timestamps, and data provenance.
- Provide a reproducible acquisition/ingestion path and preserve raw/processed data
  boundaries.
- State external-validity limits and keep real-market claims separate from synthetic
  mechanism results.
- Predeclare the venue/pool pair, sample window, evaluation unit, target patterns,
  chronological and pool-level holdouts, and calibration/evaluation split before
  inspecting evaluation outcomes.
- Reconcile reserve/swap and CEX events using a documented clock and ordering rule;
  record fees, gas, block ordering, execution delay, liquidity changes, reorg handling,
  and source data rights where available.
- Report model disagreement and measurement/parameter uncertainty rather than only a
  best-fit parameter set.

## Validation design inherited from v0.6.0

Predeclare pair, venues, period, asset orientation/decimals, timezone and observation
unit. Align CEX bid/ask and depth with DEX pool reserves, swaps and liquidity events;
retain raw events and record fees, gas, latency, block ordering, reorg handling and
provider data rights. Evaluate first sustained return, terminal in-band status, later
departure, order-to-reserve ratio and held-out surrogate performance. Keep these market
observations separate from the synthetic 40,500-path study; do not transplant its
thresholds to production.

## v0.8.0 model extension handoff

The hybrid map's 1.7% average recursive price-error gain is synthetic and concentrated
in the low-capacity, depth-2 condition. It does not improve flow-pressure prediction and
uses a known CEX shock path in recursive evaluation. If real data access is obtained,
predeclare whether the evaluation targets CEX-to-DEX price discrepancy, signed price
error, or flow pressure; document the inputs available at prediction time and avoid
feeding future market observations into a claimed live forecast. Coordinate model
robustness work with THESIS-006, but retain a separate real-data protocol and holdout.

## Dependencies

- Synthetic model mechanics and run metadata are stable.
- The empirical question, period, source, and data rights are declared before collection.


## Progress (2026-11-26)

- Selected the Kraken ETH/USDT public Post-Trade stream and the Ethereum Uniswap V2 WETH/USDT pool as a pipeline pilot pair. The DEX data is CC BY 4.0; no CEX redistribution grant was identified, so CEX rows and CEX-derived values stay private.
- Implemented a bounded, range-seeking ingestor, UTC minute alignment, event-time gap recording, optional Ethereum receipt gas enrichment, manifests/checksums, and optional private Azure Blob upload.
- Acquired a six-minute pilot: the repository contains only its three licensed DEX swap rows; the CEX capture and aligned output are local and Git-ignored. This is pipeline evidence only, not a thesis finding.
- Added optional private StorageV2/Blob infrastructure; it compiles but is not deployed. Azure CLI has no active sign-in in the current shell.
- Remaining: resolve CEX data rights for any external release; capture a predeclared, sufficiently long window; add account fee schedule, order-book depth, agent latency/capital scenarios, and assess the selected estimand on chronological/pool holdouts.

## Rights and provenance review (2026-11-30)

- Added [`RIGHTS_REVIEW_2026-11-30.md`](../../../../experiments/empirical_data/RIGHTS_REVIEW_2026-11-30.md), recording the current official Kraken API permission notice and the Open Price dataset/code license split.
- The Kraken endpoint documentation establishes the available fields, not a redistribution license. Kraken's API notices require prior permission for certain uses; this project has no written permission and keeps all CEX and CEX-derived data private. No permission request has been sent.
- The current Open Price repository marks its published data/documentation CC BY 4.0 and extraction code MIT; the checked-in DEX-only excerpt retains attribution and a checksum. Future data use must additionally pin the living source version, retrieval time, byte range, and hash.
- Binance Vision was assessed as an alternative: its 2026-08-26 terms provide a non-commercial CC BY-NC-SA grant for academic research but include additional hosting restrictions. A second-pass review on 2026-12-01 confirms the ShareAlike condition applies to redistributed derivative work, while raw datasets and derivative feeds cannot be hosted under the terms. The repository has no top-level license or existing CC BY-NC-SA boundary for thesis/site outputs. It is not selected until the intended public output licensing and hosting format are reviewed; no categorical rights claim is inferred.
- The six-minute pilot remains pipeline-only. The evaluation pair/window, target, evaluation unit, chronological and pool holdouts, scenario inputs, and model-disagreement analysis are not frozen; no evaluation outcomes have been inspected under such a protocol.

## Updated source-rights decision (2026-12-01)

- A second review of Kraken's current Global Terms (updated 2026-11-18) found that §8
  limits use of platform content to the user's own benefit and requires prior permission
  for other purposes; §9 restricts third-party distribution and automated extraction.
  The API guide also says API use is subject to Kraken terms and requires permission for
  certain uses. No project permission is on file. **Do not run the Kraken collector** or
  inspect its existing private capture as evaluation evidence until the applicable account
  terms and written permission for the intended access, processing, retention, and public
  outputs are resolved.
- The ingestor now stops before making network requests unless the operator explicitly
  confirms that written Kraken permission has been obtained. This flag is an operational
  safeguard; it is not a rights grant and does not change the current unresolved status.
- Binance Vision remains a possible alternative, not the selected source. Its current
  terms permit non-commercial academic research under CC BY-NC-SA 4.0, require the same
  license for redistributed derivatives, and prohibit hosting the source dataset or
  derivative historical/real-time feeds. Selecting it requires the author/institution to
  approve the license and distribution boundary for all affected figures and files.
- No confirmatory CEX data have been collected or analyzed under a frozen protocol. A
  rights-cleared source and written selection of the source/license path remain blocking
  prerequisites for the evaluation design.

**Current gate:** written CEX rights or a source with clearly compatible research and publication terms, followed by a predeclared evaluation protocol, are still required before confirmatory collection or analysis.

## User direction — 2026-12-02

- Pause market-data work. Do not request CEX access, collect new CEX/DEX windows,
  inspect held-out market outcomes, or run market-validation analyses unless the user
  explicitly resumes this work.
- Continue with synthetic-only follow-up and the existing frozen evidence. Existing
  pilot files remain pipeline checks; they are not market-validation results.
- This pause does not resolve redistribution rights, freeze an empirical protocol, or
  satisfy DATA-001. Keep the task and its acceptance gate open.
