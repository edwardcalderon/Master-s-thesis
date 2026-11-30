# Pool model display

- `PoolHeroModel` is the localized hero wrapper. It owns camera rotation and reset behavior, and currently receives the study's initial pool state.
- `PoolModelScene` is a presentational SVG renderer for the pool geometry. It accepts model state and camera orientation but does not calculate swaps, arbitrage, tracking error, ticks, or simulation outcomes.
- `geometry.ts` contains the projection and scene geometry; `types.ts` is the small state boundary.

A future deep 3D emulator belongs in a separate feature. It should own the simulation and pass explicit state snapshots to `PoolModelScene` (or a richer renderer) rather than putting model dynamics into this display component. The current equal-reserve hero view is a schematic, not an emulator.
