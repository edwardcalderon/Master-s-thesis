# REPRO-001 — Anonymous end-to-end synthetic reproduction package

- **Owner:** `edcalderon`
- **Status:** DONE
- **Completed:** 2026-11-30
- **Current package:** `thesis/reproducibility/anonymous-v0.8.12/`
- **Initial completion package:** `thesis/reproducibility/anonymous-v0.8.11/` (superseded after PR #19 review)

## Goal

Provide a compact, anonymous, one-command reproduction path for the accepted synthetic
evaluation, usable without the original Git history or network access.

## Acceptance criteria

- The package contains pinned source, configurations, frozen protocols, and accepted
  deterministic artifact hashes.
- One command regenerates the confirmatory, robustness, prediction, and hybrid evidence.
- A clean source-only copy completes the end-to-end run and matches the accepted result
  hashes; author metadata, private market data, and Git history are not required.
- The output documents the environment and the comparison result without claiming market
  validation.

## Evidence

- Ran the package from a fresh `/tmp` source copy with no `.git` directory or network
  dependency, using Python 3.12.3 and R 4.3.3.
- The runner completed all stages and matched 50 deterministic artifacts to the archived
  accepted SHA-256 values. It includes the core confirmation and exports, 40,500-path
  engineering sensitivity, denominator-corrected findings, 1,800-path capacity check,
  THESIS-006 factorial, flow/withdrawal sweep, configured and realized pressure-ratio
  R analyses, and hybrid exports.
- The observed configured-ratio and realized-flow comparisons remained non-improving in
  held-out log loss, consistent with the bilingual v0.8.11 manuscript.
- After PR #19 review corrected the zero-displacement feature and restored the frozen
  protocol bytes, the v0.8.12 package was run twice from clean source archives with
  separate output roots. Both runs passed source-integrity checks and matched all 50
  accepted artifact hashes; the two runs also matched one another. The package verifier
  passes from a fresh `git archive` of the current commit.

## Limits

This closes the clean synthetic reproduction-package task only. It does not satisfy
DATA-001 rights/market validation, SIM-001 browser accessibility review, SIM-002 evidence
replay, advisor review, or the remaining THESIS-006 forecast/stability scope.
