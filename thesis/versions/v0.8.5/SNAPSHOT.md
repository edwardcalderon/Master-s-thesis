# Snapshot record: v0.8.5

- Preserves the bilingual manuscript and evidence from commit `025f8ee` before the v0.8.6 corrections.
- Keeps the approved research question unchanged.
- Includes the exploratory H2 replay and the later fixed-capacity ratio check, both based on previously used seeds.
- The source has the historical denominator wording error in the no-panic check; v0.8.6 corrects it to 0/300 in each of three shock cells and 0/900 pooled.
- Includes the associated figures, tables, simulation scripts, configurations, fixtures, manifests and literature audit.
- All results are conditional on the synthetic zero-fee simulator. This snapshot does not provide independent confirmation or market-data validation.

## Reproduce the capacity-ratio check

From this snapshot directory, use fresh temporary output folders:

    python3 experiments/cex_dex_mvp/analyze_capacity_ratio_check.py \
      --output /tmp/v0.8.5-capacity-ratio \
      --export-dir /tmp/v0.8.5-export

The script reuses the archived seed range recorded in the configuration and writes checksummed path and summary outputs.
