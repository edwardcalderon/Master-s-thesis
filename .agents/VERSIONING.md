# Version and release policy

Use the repository's scoped `pnpm release:patch` flow for every release of the
manuscript or editorial UI. Do not bump release versions, manuscript macros, UI
checkpoints, or tags manually. Ordinary commits that do not release a versioned surface
do not need a release patch.

## Independent version lanes

1. **Manuscript:** `\revisionManuscrito` in `thesis/main.tex` and
   `thesis/es/main.tex` must match. Each released revision contains both language
   editions, their PDFs, the immutable source snapshot under `thesis/versions/`, and its
   PDF archive record. The manuscript tag is `manuscript-vA.B.C`.
2. **Editorial UI/workspace:** root `VERSION`, root and workspace package versions,
   public version metadata, and changelogs follow the configured SemVer workflow. A UI
   release also saves an immutable source checkpoint and advances
   `apps/web/ui-versions/current.json`. The UI tag is `vX.Y.Z`.
3. **Model and data contracts:** version simulation semantics and output schemas
   separately. Do not overwrite released evidence; preserve configuration, source
   checksums, provenance, and outputs for each run.

The manuscript and UI scopes are selected independently:

```bash
# Manuscript only; workspace/UI SemVer and checkpoint remain unchanged
pnpm release:patch -- --manuscript --summary "English manuscript revision" --summary-es "Revisión bilingüe del manuscrito"

# Editorial UI only; manuscript revision remains unchanged
pnpm release:patch -- --ui --ui-summary "Editorial UI revision" --ui-summary-es "Revisión de interfaz editorial"

# Both surfaces in one release preparation
pnpm release:patch -- --manuscript --summary "Manuscript revision" --summary-es "Revisión del manuscrito" --ui --ui-summary "UI revision" --ui-summary-es "Revisión de interfaz"
```

Select every surface being released. `--ui` is optional for a manuscript-only patch;
`--manuscript` is optional for a UI-only patch. If both surfaces change, prepare both
scopes. Manuscript-derived site copy is synchronized from the paired LaTeX sources and
does not by itself require a UI version bump. Independent changes to the site,
`packages/ui/`, or `packages/content/` do require the UI scope.

## Release checks and publication

- Complete both manuscript languages before preparing a manuscript revision. Add the
  localized English and Spanish summaries; the UI scope writes both changelog entries automatically.
- `pnpm release:patch` prepares artifacts only for the selected scope or scopes, then
  runs repository-wide verification. It writes `release-state.json` but does not commit
  or tag.
- Review the full diff, then run `pnpm release:verify`. The pre-commit hook checks
  staged changes against the required scopes and runs the full suite when the prepared
  `release-state.json` is staged. Pull-request CI checks the full branch diff and
  preparation record; release-tag checks require a matching prepared scope.
- Commit and merge the reviewed release preparation; publish only the selected matching
  tag or tags on the merged commit, after CI passes. Do not edit archived snapshots, PDFs,
  or UI checkpoints in place; correct them in a new revision.
- Use `pnpm language:check` and `pnpm thesis:citations:check` for bilingual/citation
  consistency. Automated checks validate citation-key integrity and parity; they cannot
  decide whether a source supports the prose claim.
- Do not record a verification as passed unless it ran against the exact source tree
  described.

## Current state

The live version labels, open work, evidence, failed checks, and release readiness are
recorded in [`thesis/README.md`](../thesis/README.md). Consult that status before
preparing a version; do not copy a version number from this policy file.
