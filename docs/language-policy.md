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

1. Edit the English manuscript and advance `\revisionManuscrito`; translate the same
   revision into Spanish. The website derives its visible manuscript revision, locked
   research question, and abstract from these paired TeX sources. Run
   `pnpm thesis:ui:sync` to refresh the generated content. The development server also
   watches the relevant TeX files and reloads after synchronization; the dev, build,
   lint, and typecheck commands synchronize before running. `pnpm language:check`
   rejects stale content or mismatched English/Spanish revisions and verifies the
   question approval record.
2. Preserve the thesis meaning while translating the full change into Spanish:
   equations, tables, figure meaning, citations, results, limitations, and section order. Translate or gloss
   English labels embedded in figures where needed.
3. Run `pnpm language:check`, then `make -C thesis pdf`.
4. Publish both thesis PDFs in the same Pages deployment. CI synchronizes the current
   manuscript content before building the site, compiles both entry points, and copies
   the artifacts as `master-thesis.pdf` and `master-thesis.es.pdf`.

`language-policy.json` identifies the required app locales and manuscript paths.
`scripts/check-language-pair.mjs` checks these mandatory surfaces; additional document
translations are optional.

---

[Español](es/language-policy.md)
