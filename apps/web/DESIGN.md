---
name: Master Thesis Lab
description: An editorial, evidence-first interface for exploring a bounded CEX/DEX study and its research artifacts.
colors:
  primary: "#455f4c"
  primary-soft: "#e9efe7"
  canvas: "#f7f5ef"
  panel: "#fffdf8"
  ink: "#20231f"
  muted: "#5e655d"
  faint: "#636a61"
  line: "#d8d8cf"
  line-strong: "#b9bcb1"
  dark-primary: "#b7cdb6"
  dark-primary-soft: "#29352c"
  dark-canvas: "#191b1a"
  dark-panel: "#202320"
  dark-ink: "#f0efe7"
  dark-muted: "#b9bcb2"
  dark-faint: "#8d948b"
  dark-line: "#3a3e39"
  dark-line-strong: "#5c625b"
typography:
  display:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "clamp(2.35rem, 4.35vw, 4.55rem)"
    fontWeight: 500
    lineHeight: 1.01
    letterSpacing: "-.035em"
  headline:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "clamp(2.2rem, 4.5vw, 4.15rem)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-.045em"
  title:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "1.15rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-.015em"
  body:
    fontFamily: "IBM Plex Sans, Helvetica Neue, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "IBM Plex Mono, SFMono-Regular, monospace"
    fontSize: ".72rem"
    fontWeight: 500
    lineHeight: 1.45
    letterSpacing: ".045em"
  control:
    fontFamily: "IBM Plex Mono, SFMono-Regular, monospace"
    fontSize: ".75rem"
    fontWeight: 400
  support:
    fontFamily: "IBM Plex Sans, Helvetica Neue, sans-serif"
    fontSize: ".95rem"
    lineHeight: 1.65
  research-question:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "clamp(1.3rem, 2.05vw, 1.5rem)"
    lineHeight: 1.58
  research-passage:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "clamp(1.1rem, 1.35vw, 1.24rem)"
    lineHeight: 1.62
rounded:
  square: "0px"
  inset: "7px"
  panel: "10px"
  pill: "999px"
  circle: "50%"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: ".5rem .75rem"
    minHeight: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.panel}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: ".5rem .75rem"
    minHeight: "44px"
  field-select:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.square}"
    padding: ".48rem .55rem"
  locale-option-selected:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: ".38rem .42rem"
  pool-hero-frame:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "clamp(.8rem, 1.7vw, 1.25rem)"
  research-question-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "clamp(1.4rem, 3.5vw, 2.5rem)"
---

# Design System: Master Thesis Lab

## Overview

**Creative North Star:** “Claims, methods, and evidence within scope.”

Master Thesis Lab uses a quiet academic surface: warm paper, fine rules, serif headings and key research passages, sans-serif reading text, and monospace labels for quantities and controls. Forest green marks selected states, links, and model geometry while the paper surfaces remain dominant.

The research overview shares the first viewport with a full 3D microworld display. Glass reserve tanks, a constant-product curve, a CEX reference ring, the pool-price marker, and four agent stations make the model legible while a compact HUD and controls show that the scene is synthetic and display-only.

**Key Characteristics:**
- Paper-first surfaces divided by thin rules rather than heavy card chrome.
- Serif display, sans-serif reading text, and monospace data labels.
- Forest-green emphasis with a matching light sage accent in dark theme.
- One orbitable 3D microworld scene with separate state-transition and rendering modules.

## Colors

The palette pairs warm paper and ink neutrals with a measured forest-green accent; dark theme shifts to charcoal surfaces and pale sage emphasis.

### Primary
- **Forest Green** (`primary`): links, selected labels, focus treatment, and the liquid volume in the pool schematic.
- **Soft Forest Wash** (`primary-soft`): selected controls and quiet emphasis in the light theme.
- **Pale Sage** (`dark-primary`): accent role in dark theme.
- **Deep Sage Surface** (`dark-primary-soft`): selected and emphasized dark-theme surfaces.

### Neutral
- **Warm Paper** (`canvas`): page canvas and model stage.
- **Paper White** (`panel`): model frame and reading panels.
- **Soft Ink** (`ink`): primary text and filled primary actions.
- **Muted Green-Gray** (`muted`): supporting copy and secondary controls.
- **Faint Green-Gray** (`faint`): metadata and low-priority labels.
- **Hairline** (`line`): section dividers and panel outlines.
- **Strong Hairline** (`line-strong`): control borders and structural edges.
- **Charcoal Canvas and Panel** (`dark-canvas`, `dark-panel`): dark-theme page and inset surfaces.
- **Warm Light Ink** (`dark-ink`): primary dark-theme text.
- **Dark Muted and Faint Text** (`dark-muted`, `dark-faint`): supporting copy and metadata in dark theme.
- **Dark Rules** (`dark-line`, `dark-line-strong`): dividers and control borders in dark theme.

### Named Rules
**The Accent-as-Signal Rule.** Keep forest green assigned to emphasis, selection, links, and model geometry; paper remains the dominant surface.

## Typography

**Display Font:** Source Serif 4 (with Georgia, serif fallback)
**Body Font:** IBM Plex Sans (with Helvetica Neue, sans-serif fallback)
**Label/Mono Font:** IBM Plex Mono (with SFMono-Regular, monospace fallback)

**Character:** Serif headlines give the research question an editorial scholarly voice. Sans-serif carries ordinary reading text, while monospace labels make quantities, statuses, and controls easy to scan.

### Hierarchy
- **Display:** The large thesis title, set in Source Serif 4 with a tight line-height and slight negative tracking.
- **Headline:** Section and document titles; the same serif family keeps the page hierarchy coherent.
- **Title:** Short card and model titles in the serif display face.
- **Body:** IBM Plex Sans carries explanations and interface reading text at 16px with a 1.65 line-height. Supporting notes remain at or above 15px.
- **Research passages:** Source Serif 4 presents the central question, overview lead, and expandable question titles at an editorial reading size. Supporting explanations stay in IBM Plex Sans.
- **Label:** IBM Plex Mono appears in uppercase metadata and numerical values. Labels use 11.5px text; controls use at least 12px text and 44px targets.

### Named Rules
**The Three-Voice Rule.** Use serif for the research hierarchy, sans-serif for reading text, and monospace for operational labels and measured values.

### Academic Voice

Use formal, neutral language for headings and explanatory copy. State research questions, methods, findings, and limitations directly; avoid slogans, promotional framing, and conversational prompts. Reserve imperative verbs for necessary controls such as downloads, copying, and simulation settings. Keep claims bounded to the synthetic model and the evidence shown.

## Layout

The main content is centered in a 1,400px maximum-width frame. Side gutters scale from 1.25rem to 4.5rem. Sections use generous vertical spacing, while fine rules and left-aligned indices establish a repeatable research-document rhythm. The research-question panel uses a 1,020px maximum width, 21–24px serif question text, and two expandable worked examples.

The first view leads with a titled research overview that defines the market terms, summarizes the study questions, and states the simulation boundary before the scope facts and actions. The full microworld display sits beside it on wide screens and follows it in the mobile reading order; at 1,020px the grid tightens, then stacks at 760px. The viewport and controls scale for narrow screens, while agent names remain in a responsive key beneath the rotating scene so they do not overlap the 3D geometry. Between 1,161px and 1,500px, the header places the identity and utility controls above a second row of evenly distributed, single-line navigation links. Wider screens use a single-row navigation; below 1,161px the navigation moves into a full-screen dialog. Reading mode narrows the page to 860px and hides secondary interface elements.

Below the hero, the page follows the reference order: **01 Research question → 02 The micro-world → 03 Findings → 04 Evidence ledger → 05 Thesis downloads → 06 Reproduce → 07 Cite and explore**. The method section explains six ordered stages with a selectable flow diagram before showing the local mechanism lab. The diagram distinguishes the tick-1 CEX shock, seeded noise, thresholded trend/panic response, conditional liquidity withdrawal, bounded arbitrage, and post-arbitrage recording/checks. Findings identify the evidence type and separate the confirmatory grid from exploratory replay and held-out map analysis. The ledger names sources and limits; the thesis section offers direct downloads and source links; the last two sections group run records, copyable commands, notebooks, documentation, a copyable BibTeX entry, and project resource links.

## Elevation & Depth

The system is flat by default. Paper and panel tones, fine borders, and spatial separation define layers; the canvas scene adds depth through perspective projection, translucent glass, shaded tanks, a circular stage, and grounded agent markers. There are no structural card shadows. A muted ochre marker is reserved for out-of-band states and shocks.

### Named Rules
**The Line-First Rule.** Use tonal surfaces and hairline borders to group research content; do not rely on shadow to separate sections or cards.

## Shapes

Most interface elements keep square corners and thin outlines. The research-question panel uses gently rounded corners. The microworld frame and controls follow the reference's square rule; circular marks belong to model geometry and live-state indicators rather than generic containers.

## Components

### Buttons
Compact, square-edged actions use monospace uppercase labels. The primary action is ink-filled with canvas-colored text; hover shifts it to the forest accent. Quiet actions stay transparent with a fine border and use the soft forest wash on hover. Keyboard focus uses a visible accent outline with offset.

### Chips
The English/Spanish switch is a compact, bordered segmented control. Its selected option receives a soft green fill; status and category labels use small outlined rectangles.

### Cards / Containers
The microworld and research-question panel use paper surfaces and thin rules. Research summaries and evidence rows remain unfilled, using top and bottom rules or a left divider. Numeric values and controls use monospace labels.

### Inputs / Fields
Range controls use the forest accent for their track and thumb. Select fields use a paper-white fill, thin strong border, square corners, and monospace values. Keep browser focus visible for native controls.

### Navigation
The desktop header is sticky with a continuous forest-green scroll-progress line, an original square thesis mark showing a reference line, tracking path, and tolerance bracket, a compact serif wordmark, and uppercase monospace links and utilities. The active section uses accent text and `aria-current`; when the link row collapses, a bilingual section readout remains in the header. Its opaque paper surface keeps scrolling content from showing through. Below the navigation breakpoint, a full-screen dialog presents large serif links with numbered monospace indices; the current link is highlighted and the locale, reading, theme, and repository controls remain available inside it.

### Microworld Display
The hero widget follows the supplied full-redesign reference: a live synthetic tick and event header; CEX, pool, and log-error HUD; orbitable scene with X/Y reserve tanks, invariant curve, reference ring, pool-price orb, and four agent stations; Proposition 2 ratio; a 96-tick error trace; and `c`, `κ`, withdrawal, panic, fixed-cap, shock, play/pause, and camera-reset controls. Pointer drag and arrow keys rotate the view, Home resets it, and hover targets explain scene elements. The local browser transition is deterministic and deliberately cyclic; its repeated shocks and re-deposit behavior keep the display active and are explicitly marked as not a thesis result. The canvas renderer only consumes snapshots and does not own state transitions.

### Long-form research sections

The model section uses one selectable six-stage flow rather than duplicating the stage list. Each selection highlights its position and replaces the mechanism panel with a stage-specific animated schematic, inputs, rule, outputs, explanation, and equation. The first view selects the CEX shock. The diagram describes the specified synthetic experiment; it does not imply that these six stages are universal market rules. Motion respects reduced-motion settings. The findings section pairs the H1 benchmark and recovery data with an algebraic Proposition 2 illustration, then groups the exploratory H2 replay and held-out H3 map comparison as separate evidence. The evidence ledger uses a horizontally scrollable semantic table on narrow screens. Thesis download cards and citation resources stack below 700px; controls retain touch-sized targets and visible keyboard focus.

## Do's and Don'ts

### Do:
- **Do** keep the paper surfaces, forest-green accent, serif display, sans-serif reading text, and monospace labels in their established roles.
- **Do** use thin rules and tonal surfaces to organize research material.
- **Do** retain the microworld's text alternative, pointer and keyboard rotation, hover explanations, reduced-motion behavior, and reset control.

### Don't:
- **Don't** add a new accent palette or make saturated color the dominant surface treatment.
- **Don't** round every panel or use shadows as the default way to group content.
- **Don't** present the cyclic browser demonstration as live market data or a thesis result.
