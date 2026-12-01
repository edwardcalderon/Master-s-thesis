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

PR #21 merged at `a725dc4` and installed the scope-aware pre-commit/CI/tag checks;
current GitHub main is `3c75a8d` and includes that merge. The main branch carries the baseline workspace/editorial UI v0.1.12,
manuscript v0.8.12, and UI checkpoint v22 in release-patch-state.json. The baseline is a
one-time record of existing identifiers, not a prepared release.

A repository administrator still needs to confirm branch protection and require
“Verify thesis and editorial UI releases / release-verification”. The connected GitHub
account could not inspect or change the branch rule (the API returned 403), so the
workflow's presence on main does not prove that GitHub blocks every release PR that skips
it.

The prepared candidate branch is `release/v0.1.13`, based on GitHub main `3c75a8d`, which
includes the merged PR #21 release flow. It advances workspace/editorial UI v0.1.12 to
v0.1.13, manuscript v0.8.12 to v0.8.13, and checkpoint v22 to v23. All 17 release
verification gates passed on 2026-12-01. The candidate is awaiting pull-request review and
merge; it is not published. Record the date in snapshot/changelog metadata, not version
strings or PDF filenames.

Current tracking is consolidated in the sole open
[master follow-up issue #23](https://github.com/edwardcalderon/Master-s-thesis/issues/23).
Issues #14, #16, #18, and #22 are closed as duplicate trackers; their underlying work
remains in #23. The v0.8.13 audit in #15 passed and is closed. Issue #17 and PRs #20 and
#21 are complete. Issue #23
tracks research validation, forecast/stability scope, App deployment and product checks,
research-site accessibility/performance, bilingual manuscript updates, and remaining
release governance.

---

[Español](es/release-process.md)
