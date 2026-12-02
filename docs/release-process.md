# Manuscript and editorial UI release process

The manuscript revision, editorial UI release, and UI design-history checkpoint are
separate version records:

| Record | Version source | Release tag |
| --- | --- | --- |
| English and Spanish manuscript revision | `\revisionManuscrito` in both thesis editions | `manuscript-vA.B.C` |
| Workspace/editorial UI release | Root `VERSION` and `package.json` | `vX.Y.Z` |
| UI design-history checkpoint | `apps/web/ui-versions/current.json` | None; internal history |

## One required flow, with independent scopes

Every new version of the manuscript or editorial UI must be prepared with
`pnpm release:patch`; do not bump version fields or create release tags by hand. This
requirement applies to version releases, not ordinary commits that do not release a
versioned surface. The manuscript and editorial UI scopes are independent, so a release
can advance either one or both:

| Change being released | Command |
| --- | --- |
| Bilingual manuscript only | `pnpm release:patch -- --manuscript --summary "English summary" --summary-es "Resumen"` |
| Editorial UI only | `pnpm release:patch -- --ui --ui-summary "English UI summary" --ui-summary-es "Resumen de interfaz"` |
| Both surfaces | Add both scope flags and their summaries to one command |

The `--ui` scope is optional for a manuscript-only release; conversely, `--manuscript`
is optional for a UI-only release. Select both when both surfaces have changes to
release. At least one scope is required, and every changed release surface must be
selected. The preparation guard rejects missing scopes, direct version changes without
their matching source archive/checkpoint, and a release manifest whose scopes or tags do
not match the changed files. Ordinary commits that do not change versioned sources remain
possible without preparing a release.

The workspace/editorial UI version advances only with `--ui`; a manuscript-only release
keeps that version fixed. A UI-only release keeps the manuscript revision fixed.
Manuscript-derived website fields (approved question, abstract, and revision) are
synchronized from LaTeX and do not by themselves count as an editorial UI change.
Changes under `packages/content/` are editorial UI changes.

## Prepare, review, then publish

1. Finish the English manuscript change and its required Spanish translation.
   Keep active version macros unchanged while drafting. Pass concise English and Spanish
   summaries for each selected scope. The UI scope writes paired changelog entries; a
   manuscript-only release records both summaries in its snapshot and keeps workspace
   SemVer unchanged.
2. Run `pnpm release:patch` with the exact scope or scopes being released. Manuscript
   scope synchronizes the site text, advances the paired manuscript revision, builds both
   PDFs, archives the thesis sources, the canonical `experiments/cex_dex_mvp` source
   tree, and both PDFs, then updates the PDF archive index. Generated experiment outputs,
   Lean build caches, and Python bytecode caches are excluded. UI scope
   advances workspace/editorial UI SemVer and stores a new source checkpoint. The flow
   writes `release-state.json`; it does not commit changes or create tags.
3. Review the complete diff and run `pnpm release:verify`. The manuscript archive and UI
   checkpoints are immutable; every new version uses a new archive/checkpoint directory.
4. Commit and push the reviewed changes. Wait for the release-verification PR job to pass
   and merge the pull request. Publish only the prepared tag or tags on the merged commit;
   both the local pre-push hook and the tag workflow verify that it is reachable from the
   repository's default branch. Fetch the latest default-branch ref before tagging:
   `manuscript-vA.B.C` for the manuscript, `vX.Y.Z` for the editorial UI, or both when
   both scopes were selected.

Do not edit version macros, package versions, checkpoint pointers, or release tags by
hand. Use `pnpm release:verify` for the full local release checks. `pnpm
release:preparation:check` checks staged changes locally; in pull requests the same guard
compares the net content difference between the base and head trees. `pnpm release:state:check` validates the
preparation record, `pnpm release:artifacts:check` validates manuscript archives and UI
checkpoints when a prepared release manifest exists, and tag verification requires that
record and the matching scope.

Adding a missing PDF to an already versioned snapshot completes the historical archive; it
does not create a manuscript revision. The scope guard permits new historical PDF files
and the index, while the archive verifier checks active sources, immutability, indexed
hashes, and at least three valid bilingual PDF pairs.

The preparation command creates artifacts only for its selected scope or scopes, then
runs repository-wide verification. That verification runs `pnpm language:check`, which includes the citation
coherence check. It rejects duplicate BibTeX keys, citations missing from the shared
bibliography, and differences between the English and Spanish citation-key sets. It also
checks the manuscript/site text sync and the approved research-question wording. These
structural checks do not determine whether a source supports the sentence that cites it;
that still requires academic review.

## Enforcement status and current project state — checked 2026-12-01

PR #21 installed the scope-aware pre-commit, CI, and tag checks. GitHub `main` now
points to `9e242833bd9e0942e7bede88a9bc9d914e9573ac`, which merges PR #26 and includes
the bilingual simulator dashboard. Main carries workspace/editorial UI v0.1.14,
manuscript v0.8.13, and UI checkpoint v24. PR #26 changed the UI scope only; the
manuscript version and archived thesis PDFs remain at v0.8.13.

The GitHub branch API reports `main` as unprotected. A repository administrator must
enable branch protection or a ruleset and require
“Verify thesis and editorial UI releases / release-verification” before relying on
the workflow as a merge gate.

PR #26 passed the pull-request release checks and merged. The main Pages deployment
completed successfully (run `46764677818`). The UI-only tag `v0.1.14` was published on
the merge commit; its tag-triggered release-verification workflow passed
(run `46767268514`). The earlier manuscript release
remains `v0.8.13`; its archived PDFs at `thesis/versions/v0.8.13/main.pdf` and
`thesis/versions/v0.8.13/es/main.pdf` identify that revision in their metadata and
cover pages.

Tags `v0.1.13` and `manuscript-v0.8.13` were published on the earlier manuscript merge
commit `a14fede732bf242c8abf87ab1e8096a3e7e01a85`; their verification workflows passed
(runs `46753295179` and `46753295741`). The `v0.1.14` tag advances only the workspace/UI
version, following the configured independent-scope release flow.

Current tracking is consolidated in the canonical
[master follow-up issue #23](https://github.com/edwardcalderon/Master-s-thesis/issues/23).
Issue #14 remains open as the acceptance record because empirical-data rights and
validation, forecast/stability scope and advisor review, and full deployed
accessibility/performance and infrastructure criteria remain incomplete. Issue #15 is
closed after its v0.8.13 manuscript and
reproducibility acceptance audit passed. Issues #16, #18, and #22 are closed as duplicate
trackers; their remaining work is carried in #23. PRs #20, #21, #24, and #26 are merged.

---

[Español](es/release-process.md)
