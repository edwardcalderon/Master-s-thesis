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

A second review of the [Kraken Global Terms of Service](https://www.kraken.com/legal/global-terms)
(last updated 2026-11-18) found additional restrictions relevant to this pipeline. Section 8
defines platform materials as Kraken content, permits use only for the user's own benefit,
and says prior permission is needed for another purpose. Section 9 restricts making that
content available to third parties and using scraping, data-extraction, or automated
programs on it. These terms do not establish a public academic-reuse exception for this
project. The API notice separately directs permission requests to `marketdata@kraken.com`.
Because the current ingestor automates collection, normalization, and cross-venue alignment,
the earlier pipeline prototype must not be run against Kraken again until the applicable
terms and written permission for the intended use have been resolved. The terms applicable
to the account and jurisdiction also need confirmation.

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

A second-pass review on 2026-12-01 of the current terms confirms that use of derived charts and
indicators is also governed by the dataset terms; redistributed derivative work must
retain Binance Vision attribution and the identical CC BY-NC-SA 4.0 license, while
hosting the raw datasets or derivative real-time/historical feeds is expressly
prohibited. The repository has no top-level license file, and it has not assigned a
share-alike license boundary to thesis PDFs, website figures, or derived data bundles.
The project therefore cannot assume that the current publication format satisfies the
terms. This is a compatibility question to resolve before collection or release, not a
finding that the source is categorically unusable.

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
market-performance finding is supported by the six-minute pipeline pilot. The code now
requires an explicit operator assertion that written Kraken permission has been obtained
before any new CEX request; this gate is a safeguard, not evidence that permission exists.

## Practical source paths — 2026-12-01

- **Kraken:** retain the pilot as private pipeline material and do not collect further
  CEX data until written permission covers automated access, processing, retention,
  derived results, and the planned public thesis/repository outputs. No permission request
  has been sent, and none has been granted.
- **Binance Vision:** its current [Dataset Terms](https://github.com/binance/binance-public-data/blob/master/TERMS_AND_CONDITIONS.md)
  allow non-commercial academic research under CC BY-NC-SA 4.0, require attribution and
  the same license for redistributed derivatives, and prohibit hosting raw datasets or
  derivative historical/real-time feeds. This may support a path with source archives
  downloaded directly by reproducing researchers and separately licensed static outputs,
  but it is not selected: the author/institution must first approve the license for each
  derived artifact and confirm that the thesis/site distribution model complies.
- **Alternative open source:** any replacement must have primary-source terms that
  expressly cover automated historical access, academic analysis, public figures/derived
  tables, and the intended redistribution. A third-party mirror's license alone is not
  sufficient evidence of rights to the underlying exchange data.

No CEX source is currently cleared for confirmatory collection and public reproduction.
The six-minute Kraken pilot remains acquisition/alignment pipeline evidence only.
