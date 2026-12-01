# Confirmation path replay fixture

This directory contains one deterministic, case-level replay fixture for the thesis website.

## Provenance

- Experiment protocol: `flow-withdrawal-sensitivity-0.8.9-r3`; model: `0.4.0`.
- Confirmation case: seed `84100`, scenario `p0.35_lpwithdraw_0.01_d0.5_c0.005_s-0.015_panic1`.
- The fixture contains the initial state and all 20 recorded ticks, including CEX reference price, pool price, reserves, event/order fields, and signed tracking error.
- The original accepted exports store event landmarks and path summaries rather than every tick. The exporter deterministically reruns this fixed case and checks every exported event landmark and every field of its path summary against both the accepted primary and repeat confirmation exports.
- The manifest records source, input, accepted-export, and fixture hashes and the two run identifiers.

The case was selected after inspecting the frozen confirmation outputs because its event sequence includes a CEX shock, stochastic and trend orders, a panic order, a one-time withdrawal, bounded arbitrage, sustained return, and a later departure. It is a selected teaching example, not a representative path or an inferential sample. It does not establish a market result.

## Reproduce and verify

From the repository root, with Python 3.10 or newer:

```sh
python3 experiments/cex_dex_mvp/export_representative_web_replay.py
python3 experiments/cex_dex_mvp/export_representative_web_replay.py --check
```

The first command regenerates the JSON fixture and manifest. The second regenerates in memory, checks the accepted primary and repeat landmarks and summaries, then requires byte-for-byte equality with the checked-in fixture and manifest.

## Paired H2 example

`paired_h2_withdrawal.json` contains four 21-state confirmation paths with seed `84100`: matched static-liquidity and one-time-withdrawal paths at depths 0.5 and 1.0. Within each depth pair, the paths share the CEX shock, arbitrage capacity, panic setting, horizon, and generated noise schedule; only the prescribed liquidity-provider policy differs. The depth-0.5 example shows different follow-up events. At depth 1.0, the selected paths have the same maximum absolute error and neither departs again within five ticks. These pairs were selected after inspecting frozen outputs. They illustrate individual paths, not average effects or causal results; H2 conclusions come from the factorial analysis.

The exporter checks all four paths against accepted primary and repeat confirmation exports, verifies matched factors and the common seed within each depth, and compares event landmarks and path summaries. The site lets readers switch depth and policy. From the repository root:

```sh
python3 experiments/cex_dex_mvp/export_paired_h2_web_replay.py
python3 experiments/cex_dex_mvp/export_paired_h2_web_replay.py --check
```

The paired bundle has a separate manifest and checksum. Its scene selector, event caption, chart, and state table follow the selected path.

## Paired H1 capacity example

`paired_h1_capacity.json` contains two matched 21-state confirmation paths at depth 0.5: capacity 0.5% and 3%. Both use seed `5101`, the same generated noise schedule, shock, order scaling, panic setting, and other frozen factors; arbitrage capacity is the only changed factor. The seed and first factorial cell were fixed by rule before presenting the pair, rather than chosen by inspecting path outcomes. The exporter checks each regenerated path against its accepted frozen per-path summary and verifies the accepted primary/repeat numeric exports are recorded as bytewise identical. The UI labels the pair as an illustration; H1 inference comes from the seed-level factorial analysis, not these two trajectories.

The manifest records the exact archived ABM, confirmation, and analysis source hashes used to regenerate the frozen factorial run, plus the input and accepted-export hashes. This matters because the current working copies of those source files have since changed; the exporter loads the archived source versions whose hashes match the frozen run manifest. From the repository root:

```sh
python3 experiments/cex_dex_mvp/export_paired_h1_web_replay.py
python3 experiments/cex_dex_mvp/export_paired_h1_web_replay.py --check
```

The second command regenerates both paths, checks them against accepted outcomes, and requires byte-for-byte equality with the checked-in fixture and manifest.

## Archivos en español

Consulte [`README.es.md`](README.es.md) para la descripción en español.
