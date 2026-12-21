import config from "../../../../../experiments/cex_dex_mvp/confirm_config.json";
import engineering from "../../../../../experiments/cex_dex_mvp/engineering_config.json";
import manifest from "../../../../../thesis/figures/data/manifest.json";
import review from "../../../../../thesis/figures/data/h2_review_manifest.json";
import inferenceCsv from "../../../../../thesis/figures/data/inference.csv?raw";
import cellsCsv from "../../../../../thesis/figures/data/cell_breakdown.csv?raw";
import h3Csv from "../../../../../thesis/figures/data/h3_by_condition.csv?raw";
import recoveryCsv from "../../../../../thesis/figures/data/recovery_by_cell.csv?raw";
import conditionsCsv from "../../../../../thesis/figures/data/condition_summary.csv?raw";
import postCsv from "../../../../../thesis/figures/data/h2_post_recovery.csv?raw";
import { parseCsv } from "./parseCsv";
import { researchDataFiles as files } from "./researchDataFiles";

export const policies = Object.keys(config.conditions) as (keyof typeof config.conditions)[];
export const contrasts = ["H1_primary", "H1_capacity", "H2_primary", "H3_map_vs_persistence", "H3_map_vs_scalar_ar"] as const;
export const metrics = ["excess_area", "peak_abs_log_error", "peak_excess_error"] as const;
export const options = { paired: contrasts, recovery: policies, exploratory: metrics };
export type Mode = keyof typeof options;
type Contrast = typeof contrasts[number];
type Policy = typeof policies[number];
type Metric = typeof metrics[number];

export const mainRun = {
  run_id: manifest.source_run_id,
  manifest: files.mainRunManifest,
  configuration: [files.confirmConfig, files.modelConfig],
  ...config.confirmation,
  source_git_head: manifest.source_git_head,
  response_window_ticks: config.response_window_ticks,
  source_sha256: manifest.exported_sha256,
  bootstrap_resamples: config.inference.bootstrap_resamples,
};
const reviewRun = {
  run_id: review.run_id,
  manifest: files.reviewManifest,
  configuration: [files.engineeringConfig, files.confirmConfig, files.modelConfig],
  source_sha256: { "h2_post_recovery.csv": review.outputs["h2_post_recovery.csv"].sha256 },
  seed_start: engineering.seed_start,
  seed_count: engineering.seed_count,
  depth_scales: engineering.depth_scales,
  shock_log_returns: engineering.shock_log_returns,
  bootstrap_resamples: review.procedure.bootstrap_resamples,
};

type Row = Record<string, string>;
const coordinates = (row: Row) => ({ depth: Number(row.depth_scale), shock: Number(row.shock_log_return) });
const breakdown = parseCsv(cellsCsv);
const recovery = parseCsv(recoveryCsv);
const conditions = parseCsv(conditionsCsv);
const post = parseCsv(postCsv);
export const inference = parseCsv(inferenceCsv).map(row => ({
  contrast: row.contrast,
  primary: row.primary_test === "True",
  seed_count: Number(row.seed_count),
  mean_delta: Number(row.mean_delta),
  ci95_low: Number(row.ci95_low),
  ci95_high: Number(row.ci95_high),
}));
export const h3Conditions = parseCsv(h3Csv).map(row => ({
  condition: row.condition as Policy,
  region: row.region,
  mae_map: Number(row.mae_map),
  mae_persistence: Number(row.mae_persistence),
  mae_scalar_ar: Number(row.mae_scalar_ar),
}));

type Estimate = { mean_delta: number; ci95_low: number; ci95_high: number; seed_count: number };
export type Cell = {
  depth: number;
  shock: number;
  value: number;
  denominator: number;
  sd_delta?: number;
  conditional?: Estimate;
};

function paired(contrast: Contrast) {
  const summary = inference.find(row => row.contrast === contrast)!;
  const base = { mode: "paired", run: mainRun, id: contrast, summary } as const;
  if (contrast === "H3_map_vs_persistence" || contrast === "H3_map_vs_scalar_ar") {
    const baseline = contrast === "H3_map_vs_persistence" ? "mae_persistence" : "mae_scalar_ar";
    return {
      ...base, metric: "mae", unit: "ln", sources: [files.confirmatoryInference, files.h3ByCondition],
      comparison: { first: "mae_map", second: baseline },
      by_policy: h3Conditions.map(row => ({
        condition: row.condition, region: row.region, mae_map: row.mae_map, baseline_mae: row[baseline],
      })),
    } as const;
  }
  const comparison = config.contrasts[contrast];
  const cells: Cell[] = breakdown.filter(row => row.contrast === contrast).map(row => ({
    ...coordinates(row), value: Number(row.mean_delta), sd_delta: Number(row.sd_delta), denominator: summary.seed_count,
  }));
  return {
    ...base, metric: comparison.metric, unit: comparison.metric === "excess_area" ? "ln·tick" : "ln",
    sources: [files.confirmatoryInference, files.cellBreakdown], comparison, cells,
  } as const;
}

function aggregate(policy: Policy) {
  const row = conditions.find(item => item.condition === policy)!;
  const cells: Cell[] = recovery.filter(item => item.condition === policy).map(item => ({
    ...coordinates(item), value: Number(item.recovery_rate), denominator: Number(item.runs),
  }));
  return {
    mode: "recovery", run: mainRun, id: policy, metric: "recovery_rate", unit: "proportion",
    policy: config.conditions[policy], sources: [files.conditionSummary, files.recoveryGrid],
    summary: { recovery_rate: Number(row.recovery_rate), runs: Number(row.runs) }, cells,
  } as const;
}

function exploratory(metric: Metric) {
  const prefix = "post_recovery_" + metric;
  const readEstimate = (row: Row): Estimate => ({
    mean_delta: Number(row[prefix + "_e3_minus_e1_mean"]),
    ci95_low: Number(row[prefix + "_ci95_low"]),
    ci95_high: Number(row[prefix + "_ci95_high"]),
    seed_count: Number(row[prefix + "_paired_n"]),
  });
  // The pooled row already excludes incomplete seeds. The denominator comes from the replay design.
  const summary = readEstimate(post.find(row => row.scope === "all_cells_equal_weight_complete_seeds")!);
  const cells: Cell[] = post.filter(row => row.scope === "cell").map(row => {
    const conditional = readEstimate(row);
    return { ...coordinates(row), value: conditional.mean_delta, denominator: Number(row.seed_count), conditional };
  });
  return {
    mode: "exploratory", run: reviewRun, id: metric, metric: prefix, unit: metric === "excess_area" ? "ln·tick" : "ln",
    comparison: { first: config.contrasts.H2_primary.first, second: config.contrasts.H2_primary.second },
    sources: [files.postRecovery], summary, cells,
  } as const;
}

export function evidenceView(mode: Mode, index: number) {
  if (mode === "recovery") return aggregate(policies[index]);
  if (mode === "exploratory") return exploratory(metrics[index]);
  return paired(contrasts[index]);
}
export type EvidenceView = ReturnType<typeof evidenceView>;
