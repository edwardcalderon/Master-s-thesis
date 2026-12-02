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

## Enforcement status and current project state — checked 2026-12-02

PR #21 installed the scope-aware pre-commit, CI, and tag checks. PR #26 merged the
bilingual simulator dashboard and published UI-only tag `v0.1.14`; its Pages deployment
and tag-triggered release verification passed (runs `46764677818` and `46767268514`).
Subsequent `main` commits document current task status and the bounded THESIS-006
stability scope. The current published identifiers are workspace/editorial UI v0.1.14,
UI checkpoint v24, and manuscript v0.8.14 (`manuscript-v0.8.14`). The manuscript-only
release passed tag verification and bilingual PDF checks; the Pages publication also
completed successfully. UI version and checkpoint did not change.

The last recorded GitHub branch API check (2026-12-01) reports `main` as unprotected. A
repository administrator must enable branch protection or a ruleset and require
“Verify thesis and editorial UI releases / release-verification” before relying on the
workflow as a merge gate.

Manuscript v0.8.14 and its bilingual PDFs are the current published release. Revision
v0.8.14 clarifies the abstract's distinct fixed-capacity and reserve-linked persistence
checks without adding new simulation evidence. Issue #15 remains closed after its v0.8.13
manuscript, bilingual PDF, contribution-framing, and clean reproduction criteria passed.
The synchronized local `main` worktree now contains a prepared UI-only candidate v0.1.15 /
checkpoint v25; manuscript v0.8.14 is unchanged. The release artifacts were generated
with `pnpm release:patch`, and `pnpm release:verify` passes all 18 checks after the patch
flow was fixed to advance the research and dashboard checkpoint markers together. The
candidate is committed as `77e61d3` on local `main` and pushed to draft PR
[#28](https://github.com/edwardcalderon/Master-s-thesis/pull/28), based on production
`main` at `12a7b24`. It is not merged, tagged, or deployed; production remains UI
v0.1.14 / checkpoint v24 / manuscript v0.8.14. Both required workflows passed on PR
head `5108deb`: App CI run `46988738997` and release verification run `46988738939`.
Review and merge remain pending.

Draft PR #27 remains open but stale and must not be merged or tagged. It declares UI
v0.1.16 / checkpoint v26 from a branch named `release/edcalderon/v0.1.15`; its base is
`8b7b561` and its head is `5adf89c`, while current `main` starts at `12a7b24`. It skips
the next sequential UI patch. The prepared v0.1.15 candidate must be reviewed and
published through the required release PR flow. Full assistive-technology screen-reader
review, deployed-site checks, and measured physical-device mobile performance remain
acceptance items.

Issue #14 remains open as the empirical-validation and robustness acceptance record;
[#23](https://github.com/edwardcalderon/Master-s-thesis/issues/23) is the canonical
continuation checklist. Issues #16, #18, and #22 are closed duplicate trackers, with
unfinished work retained in #23. On 2026-12-02, a read-only Azure recheck found the
optional Linux F1 App Service running with HTTPS-only enabled, but no Compute VM in the
subscription. This does not satisfy the App MVP VM deployment or its operational checks.
For THESIS-006, the author selected both forecast targets for separate evaluation; this is
not advisor approval. Review of the targets and representative-agent / ODD assumptions
remains pending, the protocol is not frozen, and no new run is authorized.
DATA-001 remains paused at the maintainer's direction; no market data were collected or
analyzed.

---

[Español](es/release-process.md)
