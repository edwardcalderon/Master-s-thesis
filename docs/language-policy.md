# Language policy

## Project default

English (`en`) is the primary language for internal project work, source files,
research notes, notebooks, and documentation. Internal working assets may be English
only. Existing Spanish companion documents can remain when useful, but they are
optional and are not a release requirement.

## Required bilingual surfaces

Only two project surfaces must be available in both English and Spanish:

1. **The web application UI and its user-facing content.** English is the default;
   Spanish is selectable from the interface. Both locale files must contain the same
   keys and content structure.
2. **The final thesis PDFs.** Every final English manuscript revision has a complete
   Spanish translation. Both PDFs share a manuscript revision and are compiled and
   published together. TeX working files are build inputs and are not copied to Pages.

| Role | Public Pages artifact |
| --- | --- |
| English primary | `thesis/master-thesis.pdf` |
| Required Spanish translation | `thesis/master-thesis.es.pdf` |

The manuscript revision is distinct from the workspace release version. The language
check enforces the app locales and matching thesis language, revision, workspace
version, and chapter order. It does not require translations of internal documents,
notebooks, task records, configurations, or experiment assets.

## Updating and publishing

1. Edit the English manuscript and translate the same content into Spanish. Leave both
   `\revisionManuscrito` macros unchanged while drafting; `pnpm release:patch
   -- --manuscript --summary "English summary" --summary-es "Resumen"` advances the paired revision when the change is
   ready. The website derives its visible manuscript revision, locked research question,
   and abstract from the paired TeX sources. Run `pnpm thesis:ui:sync` for preview; the
   release command synchronizes this content during preparation. The development server
   also watches the relevant TeX files, and the dev, build, lint, and typecheck commands
   synchronize before running. `pnpm language:check` rejects stale content or mismatched
   English/Spanish revisions and verifies the question approval record.
2. Preserve the thesis meaning while translating the full change into Spanish:
   equations, tables, figure meaning, citations, results, limitations, and section order. Translate or gloss
   English labels embedded in figures where needed.
3. Review the prepared bilingual sources, PDFs, archive, and `release-state.json`; run
   `pnpm release:verify`. The UI scope is optional and should be included only when the
   web interface itself also changed. A UI-only release omits the manuscript scope.
4. After review and successful CI, publish `manuscript-vA.B.C` for a manuscript
   revision, `vX.Y.Z` for an editorial UI release, or both when both surfaces changed.
   CI publishes the English and Spanish PDFs together as `master-thesis.pdf` and
   `master-thesis.es.pdf`.

See the [release procedure](../README.md#version-tracking) for scope detection,
verification gates, current enforcement status, and tag names.

`language-policy.json` identifies the required app locales and manuscript paths.
`scripts/check-language-pair.mjs` checks these mandatory surfaces; additional document
translations are optional.

---

[Español](es/language-policy.md)
