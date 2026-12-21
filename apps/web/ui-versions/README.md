# Web UI checkpoints

These folders preserve source checkpoints for the web interface. They do not replace or increment the workspace release version in the root `VERSION` file.

- `v1/` is the pre-redesign UI source, captured before this refactor.
- `v2/` is the overview-first redesign with the initial-state pool schematic.
- `v3/` follows the full-redesign reference, with the interactive 3D microworld display in the first viewport.
- `v4/` removes the embedded PDF preview and adds direct thesis downloads, citation, and resource links.
- `v5/` adds a bilingual interactive six-stage method flow with one selector row and a distinct animated schematic for the selected stage.
- `v6/` revises the bilingual interface copy to a formal, neutral academic register and removes promotional section framing.
- `v7/` synchronizes the main research question and abstract with the English and Spanish manuscripts.
- `v8/` applies a larger editorial type scale and adds bilingual expandable examples for the two evaluation questions.
- `v9/` aligns the mid-width navigation into a two-row header, keeps every link on one line, and preserves the compact menu on smaller screens.
- `v10/` removes agent annotations from the 3D geometry, adds a bilingual legend outside the canvas, and scales the camera framing to preserve clear space around the scene.
- `v11/` applies the approved academic type hierarchy across key research passages: serif for the overview lead and question titles, sans-serif for explanatory prose, and monospace for controls and data.
- `v12/` tracks the current reading section in the sticky navigation, adds a compact section readout when links collapse, and makes the sticky header opaque for legibility.
- `v13/` replaces the section-by-section underline with a continuous scroll-progress line along the sticky header while retaining the active section label.
- `v14/` replaces the text initials in the brand square with an original SVG mark for the CEX reference, DEX tracking path, and tolerance band.
- `v15/` clarifies the header version labels: the project release is `0.1.11`, the manuscript revision is `v0.8.11`, and the UI checkpoint number remains design-history metadata.
- `v16/` adds an accessible reusable tooltip for key metrics, concise playback actions, tick-by-tick captions for the interactive examples, and back/forward/speed controls for both example sequences. It also records live simulation settings beside the Question A playback and adds per-metric explanations to the held-out comparison.
- `v17/` replaces the flat per-step glyphs with a reusable isometric system storyboard that shares the hero scene's pool platform, glass reserves, reference ring, agents, tolerance band, and selected event path.
- `v18/` improves metric-tooltip placement at card and viewport edges, adds a roomier readable layout, and maintains clear text contrast in both themes.
- `v19/` separates playback transport from speed and camera controls, fits both groups on small screens, and keeps one-tick back/forward navigation and loop playback clear.
- `v20/` stacks the simulation controls above results at mid-widths, then progressively reduces controls from three columns to two to one and turns mobile result metrics into readable rows.
- `v21/` centralizes repository data links, retaining five primary result files, the main run manifest, and one complete data archive link while removing repeated and intermediate-file downloads from the data section and evidence ledger.
- `v22/` records the current site source with the repository data panel and manuscript v0.8.12.
- `v23/` records Improve responsive research evidence, playback controls, data provenance, and the shared 3D microworld across bilingual sections. (workspace/editorial UI 0.1.13; manuscript v0.8.13).
- `v24/` records Add a bilingual interactive simulator dashboard. (workspace/editorial UI 0.1.14; manuscript v0.8.13).
- `v25/` records Add verified scenario provenance and keyboard-accessible playground controls (workspace/editorial UI 0.1.15; manuscript v0.8.14).
- `v26/` records the restored responsive seeded ABM simulator layout, with its 3D replay, metrics, and playback controls (workspace/editorial UI 0.1.15; manuscript v0.8.14).
- `v27/` records the responsive seeded simulator repair, local dashboard routing, concurrent development services, and scenario provenance checks (workspace/editorial UI 0.1.16; manuscript v0.8.14).
- `v28/` records Improve the seeded simulator layout on tablet and mobile widths (workspace/editorial UI 0.1.17; manuscript v0.8.14).
- `v29/` records Add a localized skip link to the research landing page and a focusable main-content target. (workspace/editorial UI 0.1.18; manuscript v0.8.14).
- `v30/` records Add a bilingual browser notebook playground and thesis lab. (workspace/editorial UI 0.1.19; manuscript v0.8.14).
- `v31/` records Add a bilingual browser notebook playground and thesis lab. (workspace/editorial UI 0.1.20; manuscript v0.8.14).
- `v32/` records Fix notebook opening and include the JupyterHub proxy. (workspace/editorial UI 0.1.21; manuscript v0.8.14).
- `v33/` records Fix public JupyterLite kernel selection (workspace/editorial UI 0.1.22; manuscript v0.8.14).
- `v34/` records Bilingual evidence explorer with paired contrasts, recovery grids, eligibility counts and source-linked JSON downloads (workspace/editorial UI 0.1.23; manuscript v0.8.18).
- `v35/` records Synchronize bilingual site and citation metadata with the approved thesis title (workspace/editorial UI 0.1.24; manuscript v0.8.19).
- `v36/` records Shows the approved research question and title, and relabels the two earlier evaluation questions as supporting analyses in the evidence ledger and reproducibility list. (workspace/editorial UI 0.1.25; manuscript v0.8.20).
- `current.json` identifies the active UI checkpoint. It also records synchronized project/manuscript versions.

Keep released checkpoint folders unchanged. Use `pnpm release:patch -- --ui --ui-summary "..."` to capture the live `src/` tree in the next checkpoint. Manuscript-only patches leave the UI checkpoint unchanged.
