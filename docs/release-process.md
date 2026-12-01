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
| Bilingual manuscript only | `pnpm release:patch -- --manuscript --summary "Manuscript summary"` |
| Editorial UI only | `pnpm release:patch -- --ui --ui-summary "UI summary"` |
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

1. Finish the English manuscript change and its Spanish translation, if applicable.
   Keep the active version macros unchanged while drafting. Fill in both English and
   Spanish changelog entries before a UI version bump.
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

## Enforcement status

The current worktree contains three guard points:

- The Husky pre-commit hook checks staged versioned-surface changes on every commit and
  runs the full release verification suite when a prepared `release-state.json` is
  staged. Manuscript source changes require the paired English/Spanish
  revision and immutable source/PDF archive; edits to any versioned manuscript snapshot,
  including archived PDFs, are classified as manuscript changes. Changes to the canonical
  CEX/DEX experiment package are included in that manuscript scope. Editorial UI source
  changes require the workspace version and a new UI checkpoint. Each surface can be
  released independently.
- On pull requests, the `Verify thesis and editorial UI releases` workflow checks the
  net base-to-head tree diff and validates `release-state.json`. On release-tag events, it
  validates the tag against the prepared scope and version and rejects commits not already
  reachable from the repository's default branch.
- The pre-push hook runs release verification and bilingual PDF/layout checks when a
  release tag is pushed.

Local hooks can be bypassed. The scope-aware guard, independent release scopes, and
merged-default-branch tag check are proposed in open PR #21; `main` does not have these
changes until that PR is merged. The updated PR job must pass before merge. The flow uses
`--summary` with `--manuscript`, and advances the workspace/editorial UI version only
when `--ui` is selected.

PR #21 carries forward an existing baseline (`0.1.12`, manuscript `v0.8.12`, UI checkpoint
`v22`) in `release-patch-state.json`. The guard accepts this one-time bootstrap only when
the baseline record matches the versions in both manuscript editions and the UI index; it
does not create a release or tag. After this baseline lands on `main`, changed manuscript
or UI version identifiers require a matching `pnpm release:patch` manifest and archive.
The PR branch and author checkout are distinct states. On the PR branch, the v22 index and
snapshot are present, but `apps/web/src/App.tsx` still carries the internal `v21` marker;
`pnpm ui:checkpoint:check` reports this mismatch. The active manuscript sources also do
not match the immutable v0.8.12 archive, so `pnpm thesis:archive:check` fails. The baseline
bootstrap records the carried versions only; it does not certify either artifact as ready
for a new release. The author checkout described below separately labels its UI checkpoint
`v21` and is not release-ready either.

The connected GitHub integration has push permission but not admin permission. Its
attempt to read `main` branch protection returned 403, so required-check settings could
not be independently confirmed or changed. The local hooks and PR workflow can detect a
release that skips this process, but a blocking merge rule is not confirmed. After the
scope-aware workflow is merged, a repository admin must verify branch protection and
require `Verify thesis and editorial UI releases / release-verification` before merging.
Until then, repository-level enforcement is incomplete.

## Author checkout thesis and release state — checked 2026-12-01

The research question, evidence, contribution, limitations, and open academic work are
tracked in the [thesis status](../thesis/README.md). As checked on 2026-12-01, the working
copy identifies the workspace/editorial UI as `v0.1.12`, the manuscript as `v0.8.12`,
and the design-history checkpoint as `v21`. Those are source labels, not proof of
publication: the local `v0.1.12` tag points to an earlier commit, and GitHub has no
`v0.1.12` or `manuscript-v0.8.12` release tag. The current worktree has unprepared
changes in both manuscript and UI sources and is not release-ready. Active manuscript
sources do not match the historical v0.8.12 archive; active UI sources do not match
checkpoint v21; version-summary checks also need synchronization. The next values in the
[thesis status](../thesis/README.md) are projections only; they become release versions
after the scoped flow prepares the artifacts and CI passes.

`pnpm --filter @tesis/web typecheck` now passes after adding the stochastic labels to both
locales and declaring the repeat-control copy key. This confirms type consistency only;
the new replay still needs browser QA before release.

`pnpm language:check` passes in this checkout: the bilingual language policy, 55 shared
citation keys, manuscript-to-site synchronization, and approved research-question guard
all pass. The citation check verifies key presence and cross-language parity; it does not
judge whether each cited work substantively supports the associated claim. The committed
branch tree currently matches `origin/main`, so the base comparison finds no committed
files; uncommitted edits are checked when staged by the pre-commit hook.

---

[Español](es/release-process.md)
