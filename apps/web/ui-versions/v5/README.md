# UI v5 — interactive six-stage method flow

This checkpoint adds a bilingual, selectable six-stage diagram for the thesis model's within-tick event order. It uses a single row of stage buttons; CEX shock is selected initially. Selecting another stage updates the highlighted position and animates a stage-specific schematic alongside its reads, rule, state changes, explanatory note, and equation. Motion respects reduced-motion settings. The sequence ends with post-arbitrage state recording and invariant checks.

The stage descriptions were aligned with `thesis/chapters/06-methodology.tex`, `thesis/es/chapters/06-methodology.tex`, `experiments/cex_dex_mvp/abm_config.json`, and `experiments/cex_dex_mvp/abm.py`. The unrelated static shared-feed system overview was removed. The browser mechanism lab remains a separate local illustration.
