const repositoryFiles = "https://github.com/edwardcalderon/Master-s-thesis/blob/main/";

function file(path: string, filename: string, format: "CSV" | "CSV.GZ" | "JSON") {
  return { url: `${repositoryFiles}${path}`, filename, format } as const;
}

export const researchDataFiles = {
  revisionManifest: file("thesis/figures/data/revision_findings_manifest.json", "revision_findings_manifest.json", "JSON"),
  configuredManifest: file("thesis/figures/data/pressure_ratio_prediction/run_manifest.json", "run_manifest.json", "JSON"),
  flowManifest: file("thesis/figures/data/realized_flow_pressure/primary/run_manifest.json", "run_manifest.json", "JSON"),
  hybridResults: file("apps/web/src/data/hybrid-findings.json", "hybrid-findings.json", "JSON"),
  hybridManifest: file("thesis/figures/data/hybrid_export_manifest.json", "hybrid_export_manifest.json", "JSON"),
  cellBreakdown: file("thesis/figures/data/cell_breakdown.csv", "cell_breakdown.csv", "CSV"),
  conditionSummary: file("thesis/figures/data/condition_summary.csv", "condition_summary.csv", "CSV"),
  postRecovery: file("thesis/figures/data/h2_post_recovery.csv", "h2_post_recovery.csv", "CSV"),
  reviewManifest: file("thesis/figures/data/h2_review_manifest.json", "h2_review_manifest.json", "JSON"),
  confirmConfig: file("experiments/cex_dex_mvp/confirm_config.json", "confirm_config.json", "JSON"),
  engineeringConfig: file("experiments/cex_dex_mvp/engineering_config.json", "engineering_config.json", "JSON"),
  modelConfig: file("experiments/cex_dex_mvp/abm_config.json", "abm_config.json", "JSON"),
  recoveryGrid: file("thesis/figures/data/recovery_by_cell.csv", "recovery_by_cell.csv", "CSV"),
  idealBenchmark: file("thesis/figures/data/h1_ideal_vs_simulated.csv", "h1_ideal_vs_simulated.csv", "CSV"),
  confirmatoryInference: file("thesis/figures/data/inference.csv", "inference.csv", "CSV"),
  h3ByCondition: file("thesis/figures/data/h3_by_condition.csv", "h3_by_condition.csv", "CSV"),
  pressureDiagnostics: file("thesis/figures/data/pressure_ratio_diagnostic.csv", "pressure_ratio_diagnostic.csv", "CSV"),
  trajectorySummaries: file("thesis/figures/data/trajectories.csv", "trajectories.csv", "CSV"),
  pressurePredictions: file("thesis/figures/data/pressure_ratio_prediction/confirmation_predictions.csv", "confirmation_predictions.csv", "CSV"),
  realizedFlowPredictions: file("thesis/figures/data/realized_flow_pressure/primary/confirmation_predictions.csv", "confirmation_predictions.csv", "CSV"),
  mainRunManifest: file("thesis/figures/data/manifest.json", "manifest.json", "JSON"),
  pathReplay: file("thesis/figures/data/web_replay/representative_confirmation_path.json", "representative_confirmation_path.json", "JSON"),
  pathReplayManifest: file("thesis/figures/data/web_replay/manifest.json", "manifest.json", "JSON"),
  pairedH1PathReplay: file("thesis/figures/data/web_replay/paired_h1_capacity.json", "paired_h1_capacity.json", "JSON"),
  pairedH1PathReplayManifest: file("thesis/figures/data/web_replay/paired_h1_manifest.json", "paired_h1_manifest.json", "JSON"),
  pairedPathReplay: file("thesis/figures/data/web_replay/paired_h2_withdrawal.json", "paired_h2_withdrawal.json", "JSON"),
  pairedPathReplayManifest: file("thesis/figures/data/web_replay/paired_h2_manifest.json", "paired_h2_manifest.json", "JSON"),
  capacityFactorialPaths: file("thesis/figures/data/thesis006_factorial/path_summary.csv.gz", "path_summary.csv.gz", "CSV.GZ"),
  capacityFactorialManifest: file("thesis/figures/data/thesis006_factorial/run_manifest.json", "run_manifest.json", "JSON"),
  confirmationEventLandmarks: file("thesis/figures/data/flow_withdrawal_sensitivity/confirmation_event_landmarks.csv.gz", "confirmation_event_landmarks.csv.gz", "CSV.GZ"),
} as const;

export type ResearchDataKey = keyof typeof researchDataFiles;
