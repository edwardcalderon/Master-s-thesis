import trajectorySummary from "../../../../../thesis/figures/data/trajectories.csv?url";
import idealBenchmark from "../../../../../thesis/figures/data/h1_ideal_vs_simulated.csv?url";
import recoveryGrid from "../../../../../thesis/figures/data/recovery_by_cell.csv?url";
import pressureDiagnostics from "../../../../../thesis/figures/data/pressure_ratio_diagnostic.csv?url";
import postRecovery from "../../../../../thesis/figures/data/h2_post_recovery.csv?url";
import factorialPaths from "../../../../../thesis/figures/data/thesis006_factorial/path_summary.csv.gz?url";
import withdrawalPaths from "../../../../../thesis/figures/data/flow_withdrawal_sensitivity/confirmation_path_summaries.csv.gz?url";
import withdrawalContrasts from "../../../../../thesis/figures/data/flow_withdrawal_sensitivity/confirmation_paired_contrasts.csv?url";
import pressurePredictions from "../../../../../thesis/figures/data/pressure_ratio_prediction/confirmation_predictions.csv?url";
import realizedFlowPredictions from "../../../../../thesis/figures/data/realized_flow_pressure/primary/confirmation_predictions.csv?url";
import hybridDepth from "../../../../../thesis/figures/data/hybrid_depth_condition.csv?url";
import hybridShockDepth from "../../../../../thesis/figures/data/hybrid_shock_depth_condition.csv?url";
import mainRunManifest from "../../../../../thesis/figures/data/manifest.json?url";
import hybridRunManifest from "../../../../../thesis/figures/data/hybrid_export_manifest.json?url";
import questionAWebData from "../../data/h2-review-findings.json?url";
import questionBWebData from "../../data/hybrid-findings.json?url";
import flowWithdrawalSummary from "../../../../../thesis/figures/data/flow_withdrawal_sensitivity/factor_marginal_descriptives.csv?url";

export const researchDataFiles = {
  trajectorySummary: { url: trajectorySummary, filename: "trajectories.csv", format: "CSV" },
  idealBenchmark: { url: idealBenchmark, filename: "h1_ideal_vs_simulated.csv", format: "CSV" },
  recoveryGrid: { url: recoveryGrid, filename: "recovery_by_cell.csv", format: "CSV" },
  pressureDiagnostics: { url: pressureDiagnostics, filename: "pressure_ratio_diagnostic.csv", format: "CSV" },
  postRecovery: { url: postRecovery, filename: "h2_post_recovery.csv", format: "CSV" },
  factorialPaths: { url: factorialPaths, filename: "path_summary.csv.gz", format: "CSV.GZ" },
  withdrawalPaths: { url: withdrawalPaths, filename: "confirmation_path_summaries.csv.gz", format: "CSV.GZ" },
  withdrawalContrasts: { url: withdrawalContrasts, filename: "confirmation_paired_contrasts.csv", format: "CSV" },
  pressurePredictions: { url: pressurePredictions, filename: "confirmation_predictions.csv", format: "CSV" },
  realizedFlowPredictions: { url: realizedFlowPredictions, filename: "confirmation_predictions.csv", format: "CSV" },
  hybridDepth: { url: hybridDepth, filename: "hybrid_depth_condition.csv", format: "CSV" },
  hybridShockDepth: { url: hybridShockDepth, filename: "hybrid_shock_depth_condition.csv", format: "CSV" },
  mainRunManifest: { url: mainRunManifest, filename: "manifest.json", format: "JSON" },
  hybridRunManifest: { url: hybridRunManifest, filename: "hybrid_export_manifest.json", format: "JSON" },
  questionAWebData: { url: questionAWebData, filename: "h2-review-findings.json", format: "JSON" },
  questionBWebData: { url: questionBWebData, filename: "hybrid-findings.json", format: "JSON" },
  flowWithdrawalSummary: { url: flowWithdrawalSummary, filename: "factor_marginal_descriptives.csv", format: "CSV" },
} as const;

export type ResearchDataKey = keyof typeof researchDataFiles;
