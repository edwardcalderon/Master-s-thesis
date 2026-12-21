# Research brief

This repository documents an agent-based simulation microworld of a simplified hybrid
CEX/DEX crypto market. The CEX is an exogenous reference price; the DEX is a two-asset
constant-product pool; heterogeneous agents follow simple decision rules. The study asks
which emergent patterns of liquidity, arbitrage, volatility and risk can be generated.
The title, question, general objective and six specific objectives are fixed in the
[approved research framework](approved-research-framework.md). The executed experiments
analyze finite per-tick arbitrage capacity and a prescribed liquidity withdrawal in a
synthetic, zero-fee model. They do not estimate behavior in active markets, model a CEX
order book, or estimate a provider's withdrawal decision.

The current manuscript status records 13,500 paired main paths and 172,800 fresh-seed
confirmation paths across 576 cells. These are simulation paths, not independent market
observations. A held-out prediction comparison does not meet its prespecified log-loss
improvement criterion. External-market evaluation, CEX data rights, complete H3 replay,
and several accessibility and deployment checks remain open.

See the [current thesis status](../thesis/README.md) for the complete evidence, scope,
limitations, and working release state. See the [release procedure](release-process.md)
for separate manuscript and editorial UI versions and their required checks.

The public application supports English and Spanish, and each final manuscript release
includes both language editions. See the [language policy](language-policy.md),
[paired PDF build instructions](reproducibility.md), and the
[deterministic CEX/DEX MVP](../experiments/cex_dex_mvp/README.md).

---

[Español](es/index.md)
