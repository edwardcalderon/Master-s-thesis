# Empirical source rights review — 2026-11-30

This is a project provenance record, not legal advice. It records the sources reviewed
for the bounded Kraken/Uniswap pilot and the data handling decision made for the
repository.

## Current pilot sources

### CEX — Kraken Spot ETH/USDT

The [Post-Trade endpoint documentation](https://docs.kraken.com/api/docs/rest-api/get-post-trade)
describes the public trade endpoint and its event fields. Endpoint documentation is not
a general data redistribution license. Kraken's [API notices](https://docs-legacy.kraken.com/api/docs/guides/global-intro/)
make API use subject to the Kraken Terms and state that prior permission is required for
certain uses, including non-personal commercial use of public-endpoint data; they direct
permission requests to `marketdata@kraken.com`.

No written permission or public license covering redistribution of the captured CEX
records has been obtained or identified for this project. This does not establish that
all non-commercial academic use is prohibited. As a conservative repository boundary,
raw CEX responses, normalized CEX rows, aligned CEX/DEX rows, and CEX-derived values
remain in Git-ignored local storage or private storage. They must not be committed,
published on the website, or included in a public reproduction archive unless the
applicable terms and permissions have been reviewed and documented.

The API's publication timestamp is retained as source dissemination time. It is not a
measurement of the researcher's network, decision, or execution latency.

### DEX — Open Price / FairOnChain Uniswap V2 WETH/USDT

The current [Open Price repository README](https://github.com/DeepMining-Lab/Open_Price_Infra/blob/main/README.md)
identifies its published data and documentation as CC BY 4.0 and its extraction code as
MIT. The [CC BY 4.0 legal code](https://creativecommons.org/licenses/by/4.0/legalcode.en)
requires attribution and notice of changes when sharing licensed material. The public
three-swap pilot excerpt therefore retains its source attribution and checksum in
[`data/samples/empirical-pilot/README.md`](../../data/samples/empirical-pilot/README.md).

The provider describes the source files as living datasets and documents version
recovery for a dated publication snapshot. Any substantive follow-up must record the
retrieval time, exact source version or byte range, source hash, extraction parameters,
and transformations so that the observations are tied to a reproducible version.

## Alternative considered, not selected

[Binance Vision Dataset Terms](https://github.com/binance/binance-public-data/blob/master/TERMS_AND_CONDITIONS.md),
version 1.0 dated 2026-08-26, expressly cover historical market data and derived values.
They specify CC BY-NC-SA 4.0 for non-commercial use, identify academic research and
non-monetized educational use as permitted categories, and impose additional
restrictions concerning hosting datasets and derivative feeds. This is not a drop-in
redistribution clearance for the thesis repository or public site. The project has not
selected Binance data; it would require a separate compatibility review of the exact
outputs and their distribution before use.

## Decision and unresolved gate

- Keep the current Kraken capture private; no permission request has been sent and no
  permission has been granted.
- Continue to publish only the attributed, checksummed DEX-only pilot excerpt.
- Before collecting an evaluation window, obtain written rights for the intended
  research use, storage, retention, publication of derived results, and any raw or
  processed redistribution; otherwise select a source with rights that clearly cover
  those actions.
- Freeze the pair, time window, evaluation unit, event alignment rule, targets, and
  chronological/pool holdouts before inspecting evaluation outcomes.

**Status:** the current pilot's source and handling boundaries are documented; CEX
redistribution rights and the confirmatory evaluation window remain unresolved. No
market-performance finding is supported by the six-minute pipeline pilot.
