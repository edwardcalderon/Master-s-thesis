# Stochastic-flow and withdrawal-threshold sweep (0.8.9-r3)

This package preserves the synthetic 432-cell experiment reported in manuscript v0.8.9. It varies noise-trader activity probability, a one-time liquidity-provider withdrawal threshold, pool depth, arbitrage capacity, shock size, and panic-order availability. It does not contain market observations and does not validate a market-level threshold.

## Accepted data and reproduction

- `development_path_summaries.csv.gz`: 43,200 development paths; excluded from confirmation summaries.
- `development_event_landmarks.csv.gz`: recorded event snapshots from those excluded development paths.
- `confirmation_path_summaries.csv.gz`: all 129,600 confirmation paths.
- `confirmation_event_landmarks.csv.gz`: event snapshots for the confirmation paths, including realized signed flow and pre-arbitrage state/capacity.
- `confirmation_cell_summaries.csv`: all 432 cells, each with 300 confirmation seeds, including recovery and five-tick follow-up coverage.
- `confirmation_paired_contrasts.csv`: all 2,448 predeclared matched, seed-cluster contrasts with unadjusted descriptive 95% t intervals.
- `repeat_confirmation_*.csv[.gz]`: the separate rerun of the 300 confirmation seeds. All four numeric confirmation exports match the primary run byte for byte.
- `factor_marginal_descriptives.csv`: equal-context differences and their minimum-to-maximum ranges across matched cells. These ranges are contextual variation, not confidence intervals.
- `protocol_0.8.9-r3.md`, `configuration_0.8.9-r3.json`, and `frozen_manifest_0.8.9-r3.json`: frozen design and source hashes.
- `primary_run_manifest.json`, `repeat_run_manifest.json`, and `reproducibility_check_0.8.9-r3.json`: execution metadata, file hashes, and exact rerun comparison.
- `run_flow_withdrawal_sensitivity.py` plus `abm.py`, `confirm.py`, `run.py`, and `abm_config.json`: the executable model and runner used for the frozen run.
- `summarize_flow_withdrawal_sensitivity.py`: script for the equal-context descriptive table.
- `excluded_r2_attempt_record.json` and files prefixed `excluded_`: audit record for a completed but unaccepted r2 run. Seeds 83000–83399 are excluded because its final contrast export failed. The earlier r1 attempt used 80000–80399 and is also excluded.
- `package_manifest.json`: SHA-256 and file size for every other file in this directory.

The main results are conditional on a fee-free agent-based model with 20 discrete ticks. Unconditional five-tick departure is reported per assigned path; it must be read alongside sustained-return rate and five-tick follow-up coverage. A path that never returns cannot enter the conditional follow-up denominator. The protocol is synthetic and does not estimate causal market effects, operational performance, or a universally suitable withdrawal threshold.
