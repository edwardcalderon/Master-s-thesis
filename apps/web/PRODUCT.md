# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React and TypeScript with Vite; research copy and bilingual content come from the workspace packages.

## Users

The primary audience includes both thesis readers seeking a clear research overview and researchers checking the model, assumptions, findings, and evidence. The author confirmed that the overview should come first.

## Product Purpose

Present the thesis “Price Tracking under Bounded Arbitrage” and help readers follow its research question, synthetic CEX/DEX model, simulation findings, limitations, reproducibility materials, and English and Spanish manuscripts.

## Positioning

The research combines two analytical propositions with paired agent-based simulations and reduced-model comparisons. Its evidence is bounded to the specified synthetic model; it does not claim to validate real-market behavior or a monitoring rule.

## Operating Context

Readers follow the reference page's sequence: research question, micro-world and model order, findings, evidence ledger, direct thesis downloads, reproducibility materials, and a final citation and resource index. They can inspect browser-based controls, notebooks, documentation, and the paired thesis PDFs in English and Spanish.

## Capabilities and Constraints

- Preserve the existing bilingual content, parameter controls, result charts, live-feed status, manuscript links, theme toggle, and reading mode.
- Use a full, orbitable 3D microworld display in the hero, with a price/error HUD, reserve tanks, agent markers, error history, Proposition 2 status, and capacity/depth/scenario controls.
- Identify the repeating browser run as synthetic and display-only. It is not a thesis result or a live-market feed.
- Present the results as five evidence items: analytical benchmark, main-grid recovery, Proposition 2 conditions, exploratory withdrawal reanalysis (supporting analysis A), and held-out reduced-map comparison (supporting analysis B).
- Keep the evidence ledger explicit about evidence type, sample basis, provenance, and interpretive limits.
- Offer direct English and Spanish PDF downloads plus the corresponding LaTeX source directories; do not embed an in-page PDF reader.
- End with a copyable BibTeX citation and direct links to the data, notebooks, simulator, and literature audit.
- Put reproducibility commands, run identifiers, notebooks, and method notes in the final page section.
- Keep the local display transition, canvas renderer, and future validated 3D emulator as separate layers with explicit state boundaries.
- Explain CEX, DEX, AMM, log-price error, and capacity assumptions before relying on them in reader-facing copy.
- Keep interface checkpoints separate from workspace SemVer releases.

## Brand Commitments

Use the existing “Master Thesis Lab” name and evidence-first scholarly voice. Preserve the paper, forest-green, serif, sans-serif, and monospace identity already shared by the implementation and supplied redesign reference.

## Evidence on Hand

- Supplied landing-page references, archived verbatim as non-executable text at `apps/web/design-references/landing-reference.html.txt` and `apps/web/design-references/full-redesign-reference.html.txt`.
- Bilingual thesis copy: `packages/content/src/locales/en.json` and `packages/content/src/locales/es.json`.
- Analytical claims and scope: `thesis/chapters/01-introduction.tex`, `thesis/chapters/06-results.tex`, and their Spanish counterparts.
- Interactive model and results: `apps/web/src/features/playground/`.
- Figures and supporting data: `thesis/figures/data/`.
- Manuscript PDFs and documentation linked by the app.

Do not invent real-market measurements, causal identification, or out-of-sample market forecasts.

## Product Principles

- Explain the mechanism before using its notation.
- Use a formal academic register across headings, descriptions, results, and limitations; reserve imperative wording for necessary interface controls.
- Keep analytical bounds, simulation outcomes, and exploratory checks distinct.
- Make assumptions and data provenance easy to find.
- Keep English and Spanish functionality aligned.
- Preserve a direct path from each summary to its evidence or manuscript source.

## Accessibility & Inclusion

The redesign is mobile-first. Preserve keyboard operation, visible focus, readable contrast, reduced-motion support, and text alternatives for visual model content. The 3D view must support pointer and keyboard rotation, hover inspection, and a camera reset control.
