# Anonymous reproduction package · manuscript v0.8.11

This package reruns the accepted synthetic evaluation from its pinned code,
configurations, and protocols. It does not need the original Git history, author
metadata, network access, proprietary data, or real-market data. The scripts use
Python's standard library and base R only.

## Run

Requirements: Python 3.10 or newer and `Rscript` (R 4.0 or newer).

From this directory, run:

```bash
python3 reproduce.py --output /tmp/thesis-v0.8.11-reproduction
```

The output path must be empty or not exist. If `--output` is omitted, the runner
creates a new temporary directory and prints its location. No files in this package
are modified by a run.

## Evaluation reproduced

The runner executes the core confirmation, its thesis data export, the engineering
sensitivity, the denominator-corrected findings analysis, the independent
capacity-ratio check, both stages of the THESIS-006 factorial, both stages of the
flow/withdrawal sensitivity, the configured and realized pressure-ratio analyses,
and the held-out reduced-map evaluation and exports. Together these reproduce the
manuscript's reported synthetic evaluation; they do not add market validation.

Each deterministic numeric output is compared byte for byte with the accepted
artifact hash in `reference-manifest.json`. Timestamped run metadata is excluded.
The command exits nonzero if a source file differs from `source-manifest.json`, an
expected output is missing, or any compared result hash differs. The generated
`reproduction-report.json` records the software versions, artifact hashes, and
comparison outcomes.

## Scope

The evaluation studies the specified zero-fee synthetic CEX/DEX model. Results are
conditional on its configured event order, agent rules, parameter values, and seed
designs. This package does not support claims about market effects, operational
performance, or externally predictive trading rules.
