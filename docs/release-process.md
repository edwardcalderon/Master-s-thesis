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

## READMEs stay in step with both versions

Both root READMEs carry two generated sections: the workspace/UI release block
(`versioning:release`) and the newest manuscript entry (`versioning:manuscript`, titled
"Manuscript Changes (vA.B.C)"). `pnpm release:patch` regenerates them, and `pnpm
version:check` — part of `release:verify` — fails if either README differs from its
changelog or if the newest manuscript changelog entry is not the revision declared in
both thesis editions. After a manual changelog edit, run `pnpm readme:update`. Prose in
the READMEs outside those two sections is maintained by hand and must not claim a prepared
revision as published.

## Prepare, review, then publish

1. Finish the English manuscript change and its required Spanish translation.
   Keep active version macros unchanged while drafting. Pass concise English and Spanish
   summaries for each selected scope. The UI scope writes paired entries to the root
   `CHANGELOG.md` / `CHANGELOG.es.md`; the manuscript scope writes paired entries to
   `thesis/CHANGELOG.md` / `thesis/CHANGELOG.es.md` and records both summaries in its
   snapshot and in `release-state.json`. A manuscript-only release keeps workspace SemVer
   unchanged.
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

## Enforcement status and current project state — checked 2026-12-17

PR #21 installed the scope-aware pre-commit, CI, and tag checks. The published
identifiers verified on GitHub are manuscript v0.8.14 (`manuscript-v0.8.14`) and
workspace/editorial UI v0.1.22 / checkpoint v33 (`v0.1.22`, PR #33 merged at
`ca672f4358bab0ac6e6d38d40e062ae5d93807ae`). Their tag-triggered release verification and
Pages deployment passed. Manuscript revisions v0.8.15 and v0.8.16 were never archived or
tagged.

Manuscript v0.8.17 is a **prepared candidate, not a release**: its editorial notation
revision, snapshot, PDF pair, and `release-state.json` exist in the working tree and in
its release pull request, but it has no merge and no tag until `manuscript-v0.8.17` is
created on the merged commit. Read any README or status statement about it accordingly.

The GitHub API on 2026-12-17 reports `main` as unprotected with no rulesets. A
repository administrator must enable branch protection or a ruleset and require
“Verify thesis and editorial UI releases / release-verification” before relying on the
workflow as a merge gate.

`pnpm release:verify` runs 21 local gates, including the manuscript-changelog tests and
the bilingual PDF builds and layout checks. Tag-triggered release verification, app CI,
and Pages deployment run in CI.

Issue [#44](https://github.com/edwardcalderon/Master-s-thesis/issues/44) is the single open tracker for remaining work; #14, #23, #39 and #42
were closed as superseded and keep their history. #15 remains closed after its v0.8.13
manuscript and clean-reproduction acceptance audit. Do not create a duplicate tracker. A
UI-only release does not satisfy or close any item in #44. DATA-001
remains paused; no market data were collected or analyzed. THESIS-006 still lacks advisor
review of both forecast targets and representative-agent/ODD assumptions, the protocol
is not frozen, and no new run is authorized.

---

[Español](es/release-process.md)
