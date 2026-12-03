# Interactive microworld display

- `MicroworldDisplay.tsx` owns bilingual controls, playback, and the local display state.
- `simulation.ts` is a pure, deterministic one-tick transition. It preserves the reference's action order and is explicitly display-only: repeated shocks and re-deposit keep the illustration moving, so its trajectories are not thesis results.
- `WorldCanvas.tsx` owns canvas sizing, pointer/keyboard camera controls, hit testing, and hover copy.
- `scene.ts` is a presentational 3D canvas renderer. It consumes explicit world/settings snapshots and never changes the model state.
- `types.ts` defines the boundary between the display transition, controls, and renderer.

The same layout can later accept a dedicated, validated simulator through the `WorldState` boundary. Keep the future emulator's thesis model, agent inventories, reproducibility controls, and result provenance in that separate feature; do not treat this cyclic display demo as an implementation of the thesis experiment.
