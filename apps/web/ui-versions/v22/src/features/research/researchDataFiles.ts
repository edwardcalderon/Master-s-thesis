const repositoryFiles = "https://github.com/edwardcalderon/Master-s-thesis/blob/main/";

function file(path: string, filename: string, format: "CSV" | "JSON") {
  return { url: `${repositoryFiles}${path}`, filename, format } as const;
}

export const researchDataFiles = {
  recoveryGrid: file("thesis/figures/data/recovery_by_cell.csv", "recovery_by_cell.csv", "CSV"),
  idealBenchmark: file("thesis/figures/data/h1_ideal_vs_simulated.csv", "h1_ideal_vs_simulated.csv", "CSV"),
  pressureDiagnostics: file("thesis/figures/data/pressure_ratio_diagnostic.csv", "pressure_ratio_diagnostic.csv", "CSV"),
  pressurePredictions: file("thesis/figures/data/pressure_ratio_prediction/confirmation_predictions.csv", "confirmation_predictions.csv", "CSV"),
  realizedFlowPredictions: file("thesis/figures/data/realized_flow_pressure/primary/confirmation_predictions.csv", "confirmation_predictions.csv", "CSV"),
  mainRunManifest: file("thesis/figures/data/manifest.json", "manifest.json", "JSON"),
} as const;

export type ResearchDataKey = keyof typeof researchDataFiles;
