# SIM-002 — Animated 3D microworld, findings replay, and reproducible sandbox

- **Owner:** `edcalderon`
- **Status:** IN PROGRESS — bilingual aggregate H1–H3 evidence, representative and paired replays, local scenario persistence/import checks, a Canvas 2D fallback, browser/Python parity for models 0.3.0 and 0.4.0, and a distinct 0.4.0 sandbox are implemented. Full accessibility/deployment review and measured mobile performance remain open.
- **Priority:** Presentation follow-up to the manuscript evidence work.
- **Started:** 2026-11-30
- **Updated:** 2026-12-01; production `main` baseline v0.1.14 / manuscript v0.8.13.
- **Dependencies:** SIM-001 browser model and bilingual UI; THESIS-003 evidence provenance;
  the v0.8.0 manuscript, frozen confirmation, engineering sensitivity, and hybrid-map export.

## Outcome and scientific relevance

Create a dedicated, visually rich 3D microworld view that explains how the simulated
CEX/DEX mechanisms produce the thesis findings. Synchronize the scene with readable
charts, a timeline, and a concise explanation of the selected contrast. Add bounded
scenario exploration and browser-local saved scenarios after the evidence replay works.

The scientific evidence remains the versioned experiment and its paired contrasts.
The interface is an explanatory and teaching artifact; improved comprehension is a
hypothesis for a later pedagogical evaluation. Visual realism must not imply market
calibration, external validity, heterogeneous populations, or learning agents.

Implementation is in progress under the v0.8.13 evidence contract. The current replay
is explanatory and synthetic. It contains a representative confirmation path and three
fixed-rule matched pairs (one H1 pair and two H2 depth pairs); those examples do not complete SIM-002 or substitute for the
broader stochastic evidence.

## Evidence and implementation baseline

- Manuscript v0.8.0 retains frozen confirmation run `cex-dex-confirm-5b06486d695e`, analysis
  version 0.5.0, and ABM model 0.4.0. There are 300 independent confirmation seeds,
  13,500 runs, three depths, three negative shocks, and five conditions. E1-max is
  extrapolation; the four primary conditions drive primary inference. Runs end at
  tick 20, and the seed is the independent unit after averaging cells within seed.
- Primary H1: high-capacity arbitrage reduces excess-error area, mean paired difference
  approximately -2.263; the planned effect-size precision was not reached.
- Primary H2: adaptive withdrawal raises maximum response by approximately 0.01143
  overall. This maximum-response effect is concentrated at depth 0.5 and is zero at
  depths 1 and 2 in the tested cells. The panic ablation is exploratory.
- Primary H3: the two-state map improves one-step MAE over persistence on average,
  but it does not beat scalar AR overall and its Schur regime classification is weak.
- The v0.8.0 extension adds a held-out affine-vs-band-aware map comparison (`cex-dex-hybrid-1d1d9d2f8c5b`): the hybrid map improves recursive signed-price-error MAE by 1.7% on average, but the gain is concentrated in low-capacity arbitrage at depth 2 and flow-pressure errors do not improve. The bilingual web summary at `apps/web/src/features/playground/HybridEvidence.tsx` consumes the compact, checksummed `apps/web/src/data/hybrid-findings.json` bundle and exposes all 32 held-out cells. This chart remains part of the current SIM-001 browser surface; it does not by itself provide SIM-002's guided 3D stories.
- `thesis/figures/data/manifest.json` identifies the source run and checksums.
  `trajectories.csv` contains 420 aggregate tick rows (about 28 KB), including mean
  absolute excess and DEX deviation. These means do not identify individual trades,
  reserve paths, wallets, or role-level events. `inference.csv`, `cell_breakdown.csv`,
  `h3_by_condition.csv`, and `recovery_by_cell.csv` supply the evidence panels.
- The React/Vite site is static on GitHub Pages. SIM-001's browser model 0.3.0 supports
  bounded deterministic E0/E1 and E2 scenarios with SVG charts. A shared 3D
  `WorldCanvas` now powers three on-demand 21-state confirmation replay stories beside
  signed-error charts and an aggregate view backed by the trajectory CSV. The browser
  still does not run the stochastic confirmation model, and these selected examples are
  not estimates or the complete H1-H3 evidence set.
- The model has four representative roles: arbitrageur, noise trader, trend/panic
  trader, and LP. Adaptation is a fixed withdrawal rule, with no learning or evolution.

Source references: `experiments/cex_dex_mvp/confirm_config.json`, the experiment README,
`thesis/chapters/07-results.tex`, `thesis/chapters/08-discussion-and-conclusions.tex`,
and the immutable `thesis/versions/v0.5.0/` snapshot. Older H1c selection/holdout results
remain historical diagnostics and must not replace the current H1-H3 evidence.

## Experience and visual contract

Use a navigable 3D scene with a fixed default camera, an explicit CEX reference, a
constant-product pool with X/Y reserve indicators, and four clearly labeled role
markers. Encode reserve quantities and order directions consistently. Explain that
spatial placement is schematic; there is no spatial market geography in the model.
Animate actions only when a matching trace event exists. Avoid decorative crowds that
suggest within-role heterogeneity, or a simulated CEX order book absent from the model.

Place the tick timeline, paired comparison, and 2D evidence chart next to the scene.
Support play, pause, single-step, seek, restart, playback speed, and an explicit repeat
control. A repeat returns to the same initial state and seed, with a visible restart;
interpolation between recorded ticks is presentation only. Keep frame rate independent
of simulation time. Pause animation in a hidden tab and respect reduced motion.

The three guided stories are:

| Story | Comparison | Evidence and limitation to display |
| --- | --- | --- |
| H1: correction after a reference shock | E0, E1-low, E1-high | Excess-error area, recovery, seed distribution/interval, missed precision target. |
| H2: withdrawal in a shallow pool | E1-high versus E3 with paired noise | Maximum response by depth, including depths 1 and 2 where that difference is zero. Label any panic ablation exploratory. |
| H3: prediction and its limits | Map, persistence, scalar AR | One-step MAE and condition breakdown; weak regime classification remains visible. |

Present aggregate results and an illustrative realization with clear labels. Show
model/run identity, condition, depth, shock, seed where applicable, and synthetic scope.
Provide a readable chart/table fallback, keyboard controls, English/Spanish text, and
an accessible way to obtain the same conclusions without navigating the 3D scene.

## Implementation sequence and completion gates

### 1. Freeze the presentation data contract

Create a versioned compact presentation bundle from the confirmation artifacts. Reuse
existing figure data for aggregate charts. Include schema version, manuscript/model/
analysis versions, run ID, source hashes, units, conditions, primary/extrapolation
labels, aggregation definitions, metrics, uncertainty summaries, and synthetic scope.
Keep evidence immutable and preserve the paired seed design.

For agent animation, add a separate illustrative trace exporter that invokes the
reference ABM with a recorded configuration and seed. Document the seed-selection rule
before selecting a visually attractive path; allow alternate seeds when feasible.
Export paired conditions using the same exogenous schedule, with actual tick/event
order, pre/post reserves, wallet quantities, order amounts and directions, LP action,
and resulting prices. Do not infer these events from aggregated absolute-error data.
Retain subevent ordering when several actions occur within a tick.

Gate: exported metrics agree with reference run metrics under a documented numeric
tolerance; the manifest and trace provenance are complete; repeat export is deterministic
apart from explicitly excluded timestamps. Schema additions do not alter model rules
or overwrite released artifacts.

### 2. Build the evidence replay vertical slice

Implement a paired H2 example at depth 0.5 first, then add a depth-1 comparison so the
conditional result is apparent. Load compact artifacts on demand, animate their
recorded events, and synchronize the 2D chart and metrics with the timeline. Then add
H1 and H3 guided stories and the aggregate evidence panels.

Candidate integration paths: `apps/web/src/features/microworld/` for scene/replay/UI,
`apps/web/public/microworld/` for generated public bundles, existing locale dictionaries
for copy, and a separate exporter under `experiments/cex_dex_mvp/`. Select the 3D library
at implementation time after checking React compatibility and bundle cost. Load the
renderer only when the reader opens the view. Reuse the current visual tokens.

Gate: every displayed event comes from a trace; seeking and repeating preserve the
same outcome; all three stories display their qualifications; the view works through
GitHub Pages relative asset paths. Export/download links expose compact public artifacts.

### 3. Add bounded scenario exploration

Reuse the existing deterministic E0/E1/E2 browser calculations for their supported
scope. Identify their model version explicitly. A stochastic sandbox requires a
separate port of model 0.4.0 and parity checks against Python before it can represent
that model. The port and parity check now exist, and the website exposes a distinct
`ABM · SEEDED REPLAY · MODEL 0.4` mode. Do not present its exploratory scenarios as
confirmation results or as the frozen manuscript evidence.

Expose a versioned configuration, seed when stochastic, finite horizon, and reset.
Record interventions with tick and event order; changing a configuration starts a new
scenario or an explicitly named fork. Preserve the baseline for paired comparisons.
Keep user experiments labeled exploratory and prevent them from changing the frozen
published evidence. Share/export exact inputs and resulting metrics.

Gate: supported parameter boundaries are enforced; seeded replay reproduces the same
trajectory; Python/browser parity covers shocks, depth, role actions, and accounting.
The 0.4.0 seeded parity check and distinct user-facing sandbox are complete. Use a Web
Worker only if profiling demonstrates a responsiveness problem.

Progress on 2026-12-01: `pnpm playground:parity:check` compares 72 tracking
configurations (1,512 tick states) and five fixed-sale depth cases between browser model
0.3.0 and the Python reference. Prices, reserves, tracking errors, metrics, deterministic
replay, and constant-product accounting agree. This covers the bounded deterministic
E0/E1/E2 model only. Stochastic model 0.4.0 has a separate seeded parity command and
does not silently change the behavior or version of the deterministic exploratory model.

### 4. Save and restore local scenarios

Add named browser-local save slots and JSON export/import. Save schema/model versions,
configuration, seed, scenario identity, and playback cursor. Prefer replay from saved
inputs for bounded runs. If checkpoints are introduced, serialize complete simulation
and RNG state plus the event cursor; verify resumed and uninterrupted outcomes agree.

Handle unavailable/quota-limited storage, malformed imports, incompatible versions,
and user deletion. State clearly that local saves belong to this browser and can be
lost when browser data is cleared. Reloading can restore a scenario; simulation time
does not advance while the application is closed. A looping replay remains visibly
bounded and must not imply evidence about long-run evolution.

Gate: reload, import/export, deletion, schema rejection, and restart recovery work
without losing published evidence or mixing scenarios.

### 5. Complete accessibility, performance, and provenance review

Check EN/ES parity, keyboard use, reduced motion, narrow layouts, Canvas 2D context loss,
background-tab behavior, and static deployment paths. Keep the accessible state/chart
views usable when scene rendering is unavailable. Profile on an agreed mobile-class
reference device; report the current initial JavaScript payload and target p95 frame
time below 33 ms on the selected replay. Record measurements and any justified budget
revision before calling this gate complete.

Run reference parity/accounting checks and relevant UI tests, then repository release
checks. Review the displayed H1-H3 claims against the source manuscript and CSVs.
A small usability review should ask whether readers can explain the three findings
and limitations; any claim of measured educational benefit requires a separate study.

## Architecture

```text
Frozen confirmation artifacts -> compact versioned bundle -> static evidence charts
Reference ABM + fixed seed -> paired event traces -> synchronized 3D replay
User inputs -> bounded browser model -> exploratory scenario -> local saves/export
Optional GitHub snapshot -> freshness-checked shared-world view -> browser fallback
Optional Azure job API -> isolated bounded runs -> versioned result bundles
```

The browser-local deterministic model and published evidence view are the permanent
no-backend baseline. Once the static app and its assets have loaded, calculations must
not require a network connection, Azure configuration, or a simulation service; initial
page delivery still depends on GitHub Pages or a cached copy. Local scenarios remain
on the user's device and can be exported. The rendering loop consumes states; it does
not determine market outcomes.

The shared persistent world is an optional layer. Its GitHub-hosted snapshot may be
polled and presented with model version, synthetic-data label, tick, and update time.
The view must show stale/unavailable status and continue to the local baseline when
the snapshot is absent or old. Public GitHub scheduled workflows may be auto-disabled
after 60 days without repository activity, so this feed is a convenience rather than
the availability guarantee.

An optional higher-compute layer submits bounded, reproducible exploratory scenarios
to an Azure App Service F1 API using the reference ABM v0.4.0. Each response carries a
run ID, model/configuration version, seed range, finite horizon, paired scenario
summaries, and aggregate trajectory. The UI stores the returned JSON locally and
offers a download; runs never modify the shared-world branch. F1 has a daily CPU quota
and no SLA, and the subscription can expire, so failures disable only this layer.
Interactive results remain exploratory and do not update the frozen thesis evidence.

This service tier is not part of SIM-002's initial 3D replay gate. INFRA-001 owns its
hosting, cost, lifecycle, and recovery contract; SIM-002 owns the presentation and
fallback behavior. Longer-run persistence or evolutionary agents remain a new research
model with explicit rules and validation, not a runtime switch on the current ABM.

## Deferred persistent and evolutionary research extension

A shared world that continues while browsers are closed needs a separately scoped
service: an authoritative simulation clock, versioned state and RNG checkpoints,
append-only events, restart recovery, isolated scenario forks, bounded storage/compute,
and an explicit owner/hosting budget. Document why static bundles or local saves cannot
meet the chosen use case before introducing that infrastructure.

Long-running dynamics also need model rules for repeated shocks, depleted inventories,
liquidity replenishment, termination, and observation windows. Evolution requires
explicit strategy inheritance/update rules, fitness/selection, and possibly mutation
or learning. Each changes the research object and needs a new model version, hypotheses,
and independent evaluation. DATA-001 remains the separate empirical-validation path;
persistent synthetic records do not establish realism.

## Acceptance criteria

- [x] Versioned aggregate bundle and one independently labeled illustrative event trace.
- [x] Faithful 3D playback for the selected path with synchronized chart, pause/step/seek/restart/repeat.
- [x] Bilingual H1-H3 aggregate findings views expose uncertainty, condition-specific results, and synthetic/prediction limits.
- [x] Add one paired H2 confirmation example at depth 0.5 from matched source traces; label it as illustrative, not inferential.
- [x] Add one event-level H1 capacity replay from frozen factorial paths; keep H3 as an aggregate predictive comparison because no source trace supports a synchronized event replay.
- [x] Add the depth-1 H2 comparison to show where the aggregate maximum-response contrast is zero.
- [x] Bounded exploratory scenarios expose the deterministic model version, supported inputs, and source/configuration provenance; no random seed applies to model 0.3.0.
- [x] Bilingual documentation and bounded JSON/local-save controls describe the model version, source/configuration hashes, supported inputs, and storage limits.
- [x] Browser verification confirms named scenario save, reload persistence, restore into the original model mode, and deletion of the saved entry.
- [x] Browser verification confirms JSON export/import round-trip, malformed/incompatible imports, storage failure behavior, and isolation from frozen evidence in a local production build.
- [x] Local bilingual Canvas 2D fallback reports the current state and recovers after context restoration.
- [ ] Complete accessibility review and measured performance gates pass.
- [x] Deterministic model-0.3.0 browser/Python parity passes for 72 tracking configurations, 1,512 states, and five fixed-sale depth cases; event exporters reproduce and validate the selected trace provenance.
- [x] Port stochastic model 0.4.0 role actions and add a seeded browser/Python parity check covering event order, role actions, balances, metrics, and conservation.
- [x] SIM-001 handoff and current implementation evidence are recorded; the remaining SIM-002 criteria still gate closure.

## Risks and next action

The main risks are a visually persuasive scene that overstates model realism, a browser
port drifting from Python, and presentation work expanding into an unbounded service.
The data contract, trace provenance, paired comparisons, and phased gates address those
risks. H3 should remain legible as a conventional prediction comparison even when the
3D scene is the visual focal point.

Next action: complete assistive-technology and deployment review, then measure performance.
Keep H3 tied to its aggregate predictive evidence unless a source trace supports an
event replay.


## Implementation and verification progress — 2026-11-30

- The evidence section now contains a checksummed aggregate replay and a separate,
  deterministic 21-state confirmation-path replay. The path exporter regenerates the
  selected seed from frozen inputs and compares event landmarks and the complete path
  summary against both accepted primary and repeat exports. The case is labeled as an
  illustrative teaching example, not a population estimate.
- The selected replay uses the shared 3D `WorldCanvas`, signed-error chart, synchronized
  state caption/table, previous/play/next, tick seek, restart, camera reset, playback
  speed, and an explicit repeat toggle. The aggregate replay also exposes restart and
  repeat controls. Both pause when their browser tab is hidden and disable timed
  playback when reduced motion is requested; manual stepping remains available.
- The model 0.3.0 playground implements JSON copy/download/import plus up to eight named
  `localStorage` saves. Snapshots carry the model/configuration hashes and bounded inputs;
  imports recalculate results rather than trusting stored outputs. English and Spanish
  instructions document portability, compatibility, quota limits, and browser-local
  persistence. This deterministic playground has no random seed or replay cursor to save.
- A local PinchTab preview check on 2026-12-01 saved a named scenario, reloaded the page,
  confirmed the entry persisted, switched from E0/E1 to E2, restored the entry and
  confirmed the interface returned to E0/E1, then deleted the temporary entry and
  confirmed the list was empty. No prior saved entries were present. This verifies the
  browser-local save/reload/restore/delete path only.
- The JSON copy action displayed the app's “Clipboard unavailable” status in the PinchTab
  browser. A file download/import round-trip was not verified. Malformed/incompatible
  imports, corrupt storage, quota/unavailable storage, and isolation from frozen evidence
  remain open; the combined behavior gate is not complete.
- Targeted production-preview checks at 1366×900, 768×1024, and 390×844 found no
  page-level horizontal overflow. English and Spanish labels were checked; mobile menu
  Enter/Escape behavior and focus restoration passed. Non-repeat playback stopped at
  tick 20, repeat playback wrapped, reduced-motion mode preserved manual stepping, and
  switching to another browser tab paused playback.
- `python3 experiments/cex_dex_mvp/export_representative_web_replay.py --check`, web
  lint/build, and `pnpm language:check` pass. The build reports a 567.30 kB minified
  JavaScript chunk, above the 500 kB warning threshold.
- Still open: H1 and H3 guided trace stories; a broader set of event-level examples;
  JSON import/export round-trip and failure-path verification; a full
  keyboard/assistive-technology audit; deployed and static-relative-path review; Canvas 2D
  failure fallback; and profiling against an agreed mobile-class device. The current
  browser check is local preview evidence, not deployed evidence.

## Confirmatory H1/H3 and responsive evidence — 2026-12-01

- Added a bilingual H1 summary sourced from `inference.csv`: high capacity minus no
  arbitrage, mean paired excess-error-area difference −2.2629, 95% seed-bootstrap
  interval [−2.3448, −2.1820], and 300 seed-level contrasts. The panel states that the
  planned precision target was not reached and that the result is conditional on the
  synthetic design.
- Added a bilingual H3 view sourced from `inference.csv` and `h3_by_condition.csv`.
  Its selector switches between map-minus-persistence (−0.0008077; interval
  [−0.0009173, −0.0006915]) and map-minus-scalar-AR(1) (+0.0000822; interval
  [+0.0000780, +0.0000864]). The condition table separates four primary conditions
  from the maximum-capacity extrapolation. Copy states that finite-horizon labels are
  not observed regime classes and that this is not a market forecast.
- Production-preview content was checked in English and Spanish. The new panels were
  visually reviewed at 390×844, 768×1024, and 1024×768. A narrow four-column table
  was replaced with three-measure cards on phone layouts; the semantic table remains
  on wider screens.
- The H3 selector was changed in the browser; the positive scalar-AR interval and
  direction statement updated together. The displayed values match the source CSVs.
  `pnpm --filter @tesis/web lint` and `pnpm --filter @tesis/web build` pass. The build
  reports 582.04 kB minified JavaScript (165.93 kB gzip) and retains the existing
  >500 kB minified-chunk warning; no mobile-class frame-time profile was collected.
- These views close aggregate H1-H3 evidence coverage, not the event-replay gate. The
  existing 21-state trace remains one selected confirmation path; H1 event replay,
  additional paired H2 paths, and full state-level H3 history are not claimed.

## JSON scenario browser verification — 2026-12-01

- The production build was served locally and exercised in headless Chromium using a
  temporary browser profile. A valid tracking scenario exported and imported with its
  parameters preserved; a valid depth scenario import updated the corresponding model
  controls.
- Imported `reportedResults` were ignored and outputs were recalculated from the model.
  Malformed JSON, unsupported schema, out-of-range inputs, and files over the 32 KB
  limit each produced an error status and left the active model inputs unchanged.
- Simulated `QuotaExceededError` during save and `SecurityError` while reading saved
  scenarios produced the expected user-facing errors. The frozen `#findings` and
  `#evidence` sections were unchanged across imports.
- This closes local JSON round-trip, rejection, storage-failure, and frozen-evidence
  isolation checks. It does not establish deployed behavior, full accessibility, or
  mobile performance. PinchTab could not expose its clipboard API, so its copy control
  remains unverified in that runner.

## Paired H2 event replay — 2026-12-01

- Added a second replay story with two matched 21-state confirmation paths at depth
  0.5, using seed 84100 and the same generated noise schedule. The only varied factor
  is the prescribed liquidity-provider policy: static liquidity versus a 1% log-error
  trigger that removes 45% of reserves once.
- The static path reaches sustained return at tick 5 and has no departure in the next
  five ticks; the triggered-withdrawal path returns at tick 6 and departs during its
  five-tick follow-up. Their integrated absolute excess errors are 0.10260 and 0.23933
  log-price ticks, respectively. These selected-path values explain event sequences,
  not a sample estimate or causal comparison; H2 conclusions remain based on factorial
  results.
- The new exporter checks both paths against accepted primary and repeat confirmation
  outputs, including matched factors, seed, event landmarks, and path summaries. It
  produces a separate paired fixture and manifest with an independent checksum.
- The bilingual replay selector, chart, caption, and state table follow the chosen
  path. At the time of this entry, the depth-1 and H1 stories, fallback, and mobile checks
  were still pending; later sections record their implementation and verification.
- `python3 experiments/cex_dex_mvp/export_paired_h2_web_replay.py --check` passes;
  both paths match the accepted primary and independent-repeat exports. Web TypeScript
  lint and production build pass, as does `pnpm language:check` (including citation
  coherence and manuscript/UI synchronization). PinchTab preview inspection confirmed
  the H2 controls in English and Spanish and verified that selecting static liquidity
  changes the return tick and removes the withdrawal/departure landmarks.
- The built main JavaScript chunk is 590.48 kB minified (168.71 kB gzip), with the
  paired fixture split into on-demand chunks of 72.98 kB and 2.78 kB. The existing
  >500 kB main-chunk warning remains; mobile-class frame-time profiling is open.
- `git diff --check` passes. The release gates are not green: `version:validate` reports
  README/changelog and Spanish tracker mismatches, while archive and UI-checkpoint
  checks report that active sources differ from v0.8.12 and checkpoint v21. The
  preparation check only passes because no version changes are staged or in a PR.

## Paired H1 capacity event replay — 2026-12-01

- Added a second guided replay with two matched 21-state paths at depth 0.5, seed
  5101, and capacity levels 0.5% and 3%. The fixed selection rule uses the first
  factorial cell and the first confirmation seed after the data-preview seed; path
  outcomes did not determine which pair was selected. Capacity is the only varied
  factor, with the same generated noise schedule and other frozen conditions.
- The exporter loads the archived ABM, confirmation, and analysis files whose hashes
  match the frozen run manifest. It checks each regenerated path against the accepted
  per-path factorial summary, confirms that the accepted primary/repeat numeric
  exports are recorded bytewise identical, and writes an independent fixture manifest.
  The regenerated fixture SHA-256 is `26609b980872adee37fe0ef2a527b52461c7d29033fb28baca0c127aee292662`.
- The H1 story selector, synchronized 3D scene, chart, state caption, metrics, and table
  follow the selected capacity path. The replay directs H1 interpretation to the
  seed-level factorial evidence; neither path is an estimate or causal result.
- `python3 experiments/cex_dex_mvp/export_paired_h1_web_replay.py --check` passes.
  Web TypeScript lint passes after making five-tick follow-up fields optional for the
  H1 schema; H1 does not define that H2-specific window. Production build passes and
  emits separate H1 data chunks of 39.68 kB (4.34 kB gzip) and 2.30 kB (1.17 kB gzip).
  `pnpm language:check` and `git diff --check` also pass. The main JavaScript bundle is
  593.91 kB minified (169.64 kB gzip), above the existing 500 kB warning threshold.
- Local production-preview verification in English and Spanish confirmed the H1 labels,
  path summaries, source links, and tick captions. On the high-capacity path, seeking to
  tick 3 aligned the slider and 3D scene and showed the recorded sustained-return caption.
  At 390×844, the document width was 390 px and the replay width was 350 px with no
  horizontal overflow; the 3D scene remained visible. This is local preview evidence.
- At the time of this entry, the depth-1 pair, fallback, and mobile checks were still
  pending. Later sections record their completion. Deployed accessibility and mobile
  performance remain open; release checks are tracked separately.

## H2 depth-1 event replay — 2026-12-01

- Added the matched depth-1 static-liquidity and one-time-withdrawal confirmation paths
  alongside the existing depth-0.5 pair. The UI now selects depth first, then exposes
  the two policies; its English and Spanish notes distinguish this selected path from
  the factorial result.
- Frozen summaries for the depth-1 pair show equal maximum absolute log error
  (0.0607830572) and no five-tick departure under either policy. This selected,
  post-outcome example illustrates one realization only. The aggregate maximum-response
  contrast is zero at depth 1; the pair does not estimate that average effect.
- The exporter verifies the shared seed and matched factors within both pairs, all 21
  states and follow-up eligibility, primary/repeat event landmarks and summaries, and
  the selected depth-1 pair's equal-maximum/no-departure properties. The bilingual data
  READMEs now document all four paths and the selection limitation.
- `export_paired_h2_web_replay.py --check`, web TypeScript checking, production build,
  `pnpm language:check`, and `git diff --check` pass. Production-preview inspection
  confirmed the depth controls, both paired summaries, and the event/caption update when
  advancing to tick 1 in English. In Spanish at 390×844, the page width remained 390 px,
  the replay measured 350 px, and the 3D scene 322 px; no horizontal page overflow was
  observed. This is local preview evidence, not deployed-site evidence.
- The production build reports the existing large-main-chunk warning: 595.77 kB
  minified (170.21 kB gzip). Mobile frame-time measurement remains open.
- Remaining SIM-002 gates: deployed keyboard/screen-reader accessibility, an accessible
  no-canvas fallback, measured mobile performance, and parity/conservation/deterministic
  replay checks. These remain open; the new pair does not close the task.

## v0.6.0 findings handoff — 2026-11-25

Include supplementary run cex-dex-engineering-9438e194aa7e, with three order-size/panic variants and 40,500 synthetic paths. Show first sustained recovery, terminal in-band status, later departures and order size relative to reserves. The adaptive fixed-order paths recover at least once in 97.4% of cases, finish in-band in 81.9%, and 31.2% of recovered paths later leave the band. The shallow-depth response effect vanishes under reserve-proportional orders. Mark these as synthetic sensitivities; do not display them as production thresholds or live-world states. The 3D scene is an explanatory evidence view, not proof of external validity.

## Canvas 2D fallback and context recovery — 2026-12-01

- Added an English/Spanish fallback panel for an unavailable or failed Canvas 2D
  context. It reports the current tick, CEX reference, DEX pool price, log tracking
  error, X/Y reserves, and reserve product. The event timeline, chart, captions, and
  playback controls remain available.
- The failed canvas leaves keyboard focus and the accessibility tree while the
  fallback region is active. A restored context returns focusability to the canvas
  and removes the fallback.
- Web typecheck and production build pass. In PinchTab at 390×844, simulated
  `getContext("2d") === null` showed Spanish and English state panels with no document
  or fallback-panel horizontal overflow. Simulated context loss retained the fallback;
  simulated restoration removed it and restored the canvas accessibility/focus state.
- This verifies the local fallback path, not deployed behavior or a full
  screen-reader/keyboard audit. Mobile frame-time measurement and deployment checks
  remain open.

## Current audit snapshot — 2026-12-01

- `pnpm playground:parity:check` passes for the bounded deterministic browser model
  0.3.0 against the Python reference: 72 tracking configurations (1,512 states) and
  five fixed-sale depth cases.
- `pnpm playground:stochastic:parity:check` passes for model 0.4.0: 144 seeded paths
  (3,024 tick states) across shocks, capacities, LP rules, capacity bases, and six seeds;
  role actions, event order, prices, reserves, wallets, metrics, deterministic replay,
  and conservation match Python. This engine is exposed as the distinct versioned
  `ABM · SEEDED REPLAY · MODEL 0.4` sandbox.
- `pnpm --filter @tesis/web build` succeeds. The latest generated main JavaScript bundle
  is 632.04 kB minified (180.51 kB gzip), above the configured 500 kB warning threshold;
  no mobile-class frame-time or p95 interaction measurement has been collected.
- Full accessibility and deployed-site checks remain outstanding. This audit used
  browser-use with an isolated headless Chromium because PinchTab could not connect to
  its local daemon. Local production-preview checks do not satisfy the deployed or full
  assistive-technology gates.

## Dashboard integration UI slice — 2026-12-01

- Added a dedicated `#simulator` route with a bilingual dashboard shell, project and
  manuscript versions, locale/theme controls, model-scope facts, and a return path to
  the research evidence section. Hash navigation resolves after the destination view
  renders, including browser back/forward navigation.
- The dashboard reuses the existing bounded E0/E1 and E2 browser models and distinct
  seeded ABM 0.4.0 playground. It does not duplicate simulation logic or present the
  user-controlled scenarios as confirmation evidence. The evidence section links to
  this route; the archived single-path replay and aggregate replay now remain available
  as explicit disclosures.
- The shell has responsive mid-screen and phone layouts and shares the existing theme,
  locale dictionaries, and visual tokens. PR #26 merged it into production `main` at
  `9e242833bd9e0942e7bede88a9bc9d914e9573ac`; UI-only tag `v0.1.14` is published, while
  manuscript v0.8.13 and its PDFs remain unchanged. The tag-triggered release-verification
  run `46767268514` passed.
- This is a UI integration slice, not completion of SIM-002: guided H1/H2/H3 3D stories,
  event-driven synchronization, deployment review, full accessibility review, and
  measured mobile performance remain gated. `tsc --noEmit -p apps/web/tsconfig.json`,
  the production Vite build, language-pair check, manuscript/UI sync check, and question
  wording check pass. Isolated Chromium at 390, 768, and 1280 CSS-pixel widths confirmed
  `scrollWidth === clientWidth` at every viewport. Interaction checks confirmed stage 2
  changes the caption, E0/E1 and E2 inputs recalculate their displayed metrics, the E2
  and seeded ABM 0.4.0 views activate, the ABM next-tick control advances the event
  caption, and Spanish/theme controls update the rendered state. These local checks do
  not cover deployed behavior, a full accessibility review, screen-reader use,
  reduced-motion behavior, or measured mobile performance.
- Investigated the reported local-to-production redirect. The IDE checkout is the dirty
  `release/v0.1.12` branch; its `EvidenceReplay.tsx` hard-codes the GitHub Pages URL with
  `#model`. That checkout remains untouched. Current `main` instead links to the
  same-origin `#simulator` route. PinchTab on the clean `main` preview at port 4176
  confirmed that clicking the CTA from the bottom of the landing page opens the dashboard
  on localhost at its header (`scrollY = 0`). The production Vite build passed after the
  route change. Direct-refresh and return navigation were checked before the latest
  scroll correction and still need a post-fix browser rerun. The Pages deployment
  succeeded in run `46764677818`; deployed-browser and complete accessibility/performance
  checks remain open. The local release suite passed all 17 gates before tag publication.
  The scroll correction is post-v0.1.14 working-tree code and is not committed or
  released; run the post-fix refresh/history check before preparing its UI-only patch.

## Stochastic model parity — 2026-12-01

Added a separate browser model 0.4.0 engine with a CPython-compatible integer-seed noise
schedule, noise/trend/panic/LP actions, bounded arbitrage, wallet accounting, and
per-tick conservation checks. `pnpm playground:stochastic:parity:check` compares 144
seeded paths across both shocks, three arbitrage capacities, static/adaptive LP rules,
both capacity bases, and six seeds (including one larger than 32 bits) against `abm.py`.
The release verification now includes both deterministic and stochastic parity commands.
This engine remains separate from the user-facing deterministic 0.3.0 controls; exposing
it as a distinct versioned sandbox is complete. Broader accessibility, deployment, and
mobile performance review remain open.

## Question modal focus and responsive review — 2026-12-01

- Updated the native question-example dialog to move initial keyboard focus to its
  localized close button after `showModal()`. Before the change, Chromium focused the
  scroll container. Escape closes the dialog and restores focus to the launching
  example button when opened through a pointer event.
- In the local production build, both English and Spanish question examples were
  reviewed at 390×844, and both Spanish examples at 768×1024. The document had no
  horizontal overflow at either width; dialogs stayed within the viewport and their
  close buttons received initial focus. The predictive-map chart and table scroll within
  their own containers on phone width.
- At 390×844 with reduced motion enabled, question A opens paused at tick 0; manual
  forward and back controls move to tick 1 and return to tick 0. Playback controls and
  metric explanations expose localized accessible names. Escape behavior and focus
  return were verified.
- `pnpm --filter @tesis/web typecheck` and production build pass after the focus change.
  The built main JavaScript chunk is 632.04 kB minified (180.51 kB gzip), above the
  500 kB warning threshold. This is a targeted local modal/layout check, not a full
  screen-reader or deployed-site audit, and no mobile-class frame-time profile was run.
- Posted this evidence to [issue #14](https://github.com/edwardcalderon/Master-s-thesis/issues/14#issuecomment-7316787542)
  before the project follow-ups were consolidated. Issue #14 was reopened on 2026-12-01
  as the acceptance record; #16, #18, and #22 are closed duplicate trackers. The canonical
  [continuation checklist #23](https://github.com/edwardcalderon/Master-s-thesis/issues/23)
  retains unfinished empirical, research, infrastructure, and accessibility/performance
  work. Issue #15's v0.8.13 manuscript and reproducibility audit passed and is closed.

## Initial payload split — 2026-12-01

- Deferred the dashboard route, below-fold findings/evidence sections, 3D model, question
  example, archived path replay, and seeded sandbox into separate chunks. The research
  view loads each section when it approaches the viewport; interactive scenarios load
  only when opened. Bilingual loading announcements and an immediate-render fallback
  for browsers without `IntersectionObserver` preserve the content path. The `#cite`
  navigation target stays in the page shell while its content is deferred.
- The production web build's initial JavaScript chunk fell from 640.82 kB minified
  (183.34 kB gzip) to 343.24 kB (105.80 kB gzip), a 46.5% minified and 42.3% gzip
  reduction. The main chunk is now below Vite's 500 kB warning threshold. Typecheck,
  production build, bilingual/citation/question synchronization, PDF archive, version,
  and whitespace checks pass; the manuscript revision and PDFs remain unchanged.
- This UI work is still uncommitted on local `main`; the release remains v0.1.14 and
  checkpoint v24. The open performance gate is not complete: the initial-chunk reduction
  is a build measure, not mobile-device p95 frame-time evidence. Browser interaction,
  direct-refresh/back navigation after the route correction, and deployed checks still
  require review before preparing a UI-only release.

## Local development route — 2026-12-01

- Start only the public web app from the repository root with
  `pnpm --filter @tesis/web dev`; open the URL Vite prints because it selects the next
  available port when the default is occupied. This session served clean `main` at
  `http://localhost:5176/` because ports 5173–5175 were already in use.
- The evidence card CTA points to the same-origin `#simulator` view. The route is also
  selected on direct load and synchronized on browser back/forward; neither path uses a
  production hostname. Browser confirmation of direct refresh and return navigation
  after the scroll correction remains outstanding.

## Candidate preparation — 2026-12-01 (historical status)

- The published `main` baseline remains v0.1.14 / checkpoint v24. A UI-only candidate
  is prepared locally on `main` as v0.1.15 / checkpoint v25; the manuscript remains
  v0.8.13 and its archived bilingual PDFs are unchanged.
- Candidate preparation exposed a stale checkpoint marker in
  `SimulatorDashboard.tsx`. `scripts/release-patch.mjs` now updates both the app-shell
  and dashboard markers, and the v25 snapshot matches them.
- `pnpm release:verify` passes all 17 gates, including deterministic and stochastic
  browser/Python parity, typecheck, lint, builds, PDF archive hashes, blind PDF builds,
  and bilingual layout checks. `git diff --check` passes.
- The source route and same-origin return links are wired. The local Vite process is
  live at `http://localhost:5176/`; direct-refresh and browser back/return interactions
  after the scroll correction are not browser-verified. Do not count source inspection
  as interaction evidence.
- The candidate remains uncommitted, untagged, and undeployed. SIM-002 stays in progress
  pending browser/accessibility review, deployed checks, and measured mobile performance.
  Issue #14 remains open for its empirical, advisor, and deployment acceptance criteria;
  issue #23 remains the canonical continuation checklist.

## Integrated local development runner — 2026-12-02

- Added `pnpm run dev:all` (also the `pnpm dev` default) using `concurrently` to start
  the thesis site, Expo dashboard, and foreground PocketBase/Mailpit stack together.
  `pnpm run dev:web` remains available for site-only work.
- The endpoints are Vite `127.0.0.1:5173`, Expo web/Metro `127.0.0.1:8081`, PocketBase
  `127.0.0.1:8090`, and Mailpit `127.0.0.1:8025`. Ctrl+C stops all foreground services.
- Verification from the synchronized local `main` checkout returned HTTP 200 from all
  four services. Vite-served `EvidenceReplay` links to same-origin `#simulator`; served
  `App.tsx` selects the dashboard on direct hash load and hash changes. This is local
  HTTP/source verification, not a visual browser click-through or deployed-site check.
- The first Docker image pull using the host credential context was rejected by GHCR.
  A clean temporary Docker config pulled the pinned public images without reading or
  changing user credentials; PocketBase and Mailpit then started successfully.
- This does not close SIM-002: post-correction browser navigation, accessibility,
  deployed checks, and measured mobile performance remain open under #14 and #23.

## PR #27 release update — 2026-12-02

- The v0.1.15 / checkpoint v25 candidate is committed and pushed in draft PR #27;
  published `main` remains v0.1.14 / checkpoint v24 and manuscript v0.8.13.
- All 17 local release gates passed. PR release-verification and App CI also passed on
  commit `1ec2ae799b056f41ce6b3105f2182847410f94fe`, including both blind PDF builds.
- The PR remains draft because direct-refresh/back navigation, responsive browser
  review, and deployed-site review are outstanding. No release tag has been created.
- SIM-002 remains in progress for these checks, accessibility, and measured mobile
  performance; #14 and #23 retain the broader acceptance work.
