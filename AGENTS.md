# Repository agent workflow

## Keep the local development checkout on `main`

- Use the synchronized local `main` checkout as the canonical place for repository
  changes. Before editing, inspect the worktree and confirm its base against
  `origin/main`; do not discard or overwrite existing local changes to synchronize.
- Do not continue implementation on a stale or already merged feature/release branch.
  Keep the active local checkout on `main`. When a pull request is required, commit the
  reviewed candidate on local `main` and publish that commit to a temporary remote
  review branch without switching the local checkout. After merge, fast-forward local
  `main` to `origin/main` and remove obsolete remote review branches only after checking
  that the worktree is clean.
- Do not push directly to the default branch when the repository release process
  requires pull-request review. Never tag an unmerged candidate.

## Prepare versioned releases through the release flow

- Every manuscript or editorial UI version change must use `pnpm release:patch`; do not
  edit version macros, package versions, UI checkpoint pointers, or release tags by hand.
- Select only changed versioned surfaces. A UI-only release advances project/UI SemVer
  and its design checkpoint while preserving the manuscript revision. A manuscript-only
  release advances the bilingual manuscript revision while preserving project/UI SemVer
  and the UI checkpoint. Include both scopes only when both surfaces changed.
- Review the complete diff and require `pnpm release:verify` to pass before committing.
  Run the staged release-preparation and secret checks on the exact commit contents.
  Open or update the release PR, wait for required CI, merge it, synchronize local
  `main`, then create only the prepared tag on the merged commit.
- Report production versions separately from local or pull-request candidates. A
  prepared or verified candidate is not published until its merge and tag are verified.

## Preserve research and task boundaries

- The title, research question, general objective and OE1–OE6 of the thesis proposal presented
  on 22 July 2026 are the only approved research framework (see
  `docs/approved-research-framework.md`). Do not reword, shorten, reorder or replace them in
  the manuscript, web copy, ledgers or documentation. Manuscript chapters are complete,
  final prose: no process, approval-status or release wording inside them. A change needs
  prior written authorization from the directors, the advisory committee or the Faculty and
  then the procedure in `docs/research-change-control.md`.
- Keep issue and task status aligned with verified repository and deployment state.
  Leave acceptance work open when external review or deployment checks remain.
- Do not freeze or execute THESIS-006 forecast work until the advisor's response on the
  proposed targets and representative-agent/ODD assumptions is recorded.
- DATA-001 market-data work remains paused unless the maintainer explicitly resumes it.
