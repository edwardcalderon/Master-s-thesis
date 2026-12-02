import { useState } from "react";
import type { Locale } from "@tesis/content";
import inferenceCsv from "../../../../../thesis/figures/data/inference.csv?raw";
import h3Csv from "../../../../../thesis/figures/data/h3_by_condition.csv?raw";
import runManifestJson from "../../../../../thesis/figures/data/manifest.json";
import { researchDataFiles } from "../research/researchDataFiles";

type InferenceRow = {
  contrast: string;
  seed_count: number;
  mean_delta: number;
  ci95_low: number;
  ci95_high: number;
};

type H3ConditionRow = {
  condition: string;
  region: "primary" | "extrapolation";
  mae_map: number;
  mae_persistence: number;
  mae_scalar_ar: number;
};

type H3Comparison = "persistence" | "scalar_ar";

const copy = {
  en: {
    title: "What the confirmatory comparisons show",
    h1: "H1 · Capacity and tracking error",
    h1Description: "The paired contrast compares the high-capacity rule with arbitrage disabled, averaged across the prespecified shock and depth cells.",
    h1Metric: "Δ excess-error area (ln·tick) · high capacity − no arbitrage",
    pairedSeeds: "paired seeds",
    interval: "95% seed-bootstrap interval",
    negativeFavors: "Negative values favor high capacity. The prespecified precision target was not reached; the estimate is limited to this synthetic design.",
    h3: "H3 · Two-state map and simple baselines",
    h3Description: "One-step mean absolute error (ln) on held-out paths, averaged by seed across four primary conditions; lower is better.",
    comparison: "Paired mean difference",
    mapPersistence: "Map − persistence",
    mapAr: "Map − scalar AR(1)",
    mapWinsPersistence: "Negative values favor the two-state map.",
    mapLosesAr: "Positive values favor scalar AR(1).",
    condition: "Condition",
    map: "Two-state map",
    persistence: "Persistence",
    ar: "Scalar AR(1)",
    primary: "Primary",
    extrapolation: "Extrapolation",
    h3Limit: "The map beats persistence in three of four primary conditions, but not scalar AR(1) in any. Finite-horizon labels summarize simulated paths; they are not observed regime classes. This is not a market forecast.",
    sourceH1: "H1 inference CSV",
    sourceH3: "H3 condition CSV",
    run: "Source run",
    unavailable: "The versioned comparison data are unavailable.",
  },
  es: {
    title: "Qué muestran los contrastes confirmatorios",
    h1: "H1 · Capacidad y error de seguimiento",
    h1Description: "El contraste pareado compara la regla de capacidad alta con el arbitraje desactivado, promediando las celdas preespecificadas de choque y profundidad.",
    h1Metric: "Δ área de error excedente (ln·tick) · capacidad alta − sin arbitraje",
    pairedSeeds: "semillas pareadas",
    interval: "Intervalo bootstrap del 95 % por semilla",
    negativeFavors: "Los valores negativos favorecen la capacidad alta. No se alcanzó la precisión preespecificada; la estimación se limita a este diseño sintético.",
    h3: "H3 · Mapa de dos estados y referentes simples",
    h3Description: "Error absoluto medio a un paso (ln) en trayectorias reservadas, promediado por semilla en cuatro condiciones principales; un valor menor es mejor.",
    comparison: "Diferencia media pareada",
    mapPersistence: "Mapa − persistencia",
    mapAr: "Mapa − AR(1) escalar",
    mapWinsPersistence: "Los valores negativos favorecen el mapa de dos estados.",
    mapLosesAr: "Los valores positivos favorecen el AR(1) escalar.",
    condition: "Condición",
    map: "Mapa de dos estados",
    persistence: "Persistencia",
    ar: "AR(1) escalar",
    primary: "Principal",
    extrapolation: "Extrapolación",
    h3Limit: "El mapa supera a la persistencia en tres de cuatro condiciones principales, pero no al AR(1) escalar en ninguna. Las etiquetas de horizonte finito resumen trayectorias simuladas; no son clases de régimen observadas. No es un pronóstico de mercado.",
    sourceH1: "CSV de inferencia H1",
    sourceH3: "CSV de condiciones H3",
    run: "Corrida de origen",
    unavailable: "Los datos versionados de comparación no están disponibles.",
  },
} satisfies Record<Locale, Record<string, string>>;

function parseCsv<T>(csv: string): T[] {
  const [headerLine, ...lines] = csv.trim().split(/\r?\n/);
  const headers = headerLine.split(",");
  return lines.map((line) => {
    const values = line.split(",");
    return Object.fromEntries(headers.map((header, index) => [header, values[index]])) as unknown as T;
  });
}

const inference = parseCsv<InferenceRow>(inferenceCsv).map((row) => ({
  ...row,
  seed_count: Number(row.seed_count),
  mean_delta: Number(row.mean_delta),
  ci95_low: Number(row.ci95_low),
  ci95_high: Number(row.ci95_high),
}));

const h3Conditions = parseCsv<H3ConditionRow>(h3Csv).map((row) => ({
  ...row,
  mae_map: Number(row.mae_map),
  mae_persistence: Number(row.mae_persistence),
  mae_scalar_ar: Number(row.mae_scalar_ar),
}));

const manifest = runManifestJson as { source_run_id: string };
const h1Result = inference.find((row) => row.contrast === "H1_primary");
const h3Persistence = inference.find((row) => row.contrast === "H3_map_vs_persistence");
const h3Ar = inference.find((row) => row.contrast === "H3_map_vs_scalar_ar");
const conditionOrder = [
  "E0-arb-off-static",
  "E1-arb-low-static",
  "E1-arb-high-static",
  "E3-adaptive-lp-high-arb",
  "E1-arb-max-static",
];

function number(value: number, locale: Locale, digits = 6) {
  return new Intl.NumberFormat(locale === "es" ? "es-CO" : "en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export default function QuestionEvidence({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [comparison, setComparison] = useState<H3Comparison>("persistence");
  const selected = comparison === "persistence" ? h3Persistence : h3Ar;
  const conditionLabels: Record<string, string> = locale === "es" ? {
    "E0-arb-off-static": "E0 · sin arbitraje",
    "E1-arb-low-static": "E1 · capacidad baja",
    "E1-arb-high-static": "E1 · capacidad alta",
    "E3-adaptive-lp-high-arb": "E3 · retiro único",
    "E1-arb-max-static": "E1 · capacidad máxima",
  } : {
    "E0-arb-off-static": "E0 · no arbitrage",
    "E1-arb-low-static": "E1 · low capacity",
    "E1-arb-high-static": "E1 · high capacity",
    "E3-adaptive-lp-high-arb": "E3 · one-time withdrawal",
    "E1-arb-max-static": "E1 · maximum capacity",
  };

  if (!h1Result || !selected) return <p className="question-evidence-unavailable">{t.unavailable}</p>;

  const comparisonLabel = comparison === "persistence" ? t.mapPersistence : t.mapAr;
  const comparisonDescription = comparison === "persistence" ? t.mapWinsPersistence : t.mapLosesAr;
  const displayedConditions = conditionOrder.flatMap((condition) => {
    const row = h3Conditions.find((item) => item.condition === condition);
    return row ? [{ condition, row }] : [];
  });

  return <div className="question-evidence">
    <h3 className="question-evidence-title">{t.title}</h3>
    <div className="question-evidence-grid">
      <article className="finding-panel question-evidence-card" aria-labelledby="question-evidence-h1">
        <div className="finding-heading">
          <div><p className="eyebrow">{t.h1}</p><h4 id="question-evidence-h1">{t.h1Description}</h4></div>
          <span className="finding-evidence-tag">n = {h1Result.seed_count} · {manifest.source_run_id}</span>
        </div>
        <div className="question-evidence-estimate">
          <div><span>{t.h1Metric}</span><strong>{number(h1Result.mean_delta, locale, 4)}</strong></div>
          <div><span>{t.interval}</span><strong>[{number(h1Result.ci95_low, locale, 4)}, {number(h1Result.ci95_high, locale, 4)}]</strong></div>
        </div>
        <p className="question-evidence-note">{t.negativeFavors}</p>
        <a className="finding-foot-link" href={researchDataFiles.confirmatoryInference.url}>{t.sourceH1} ↗</a>
      </article>

      <article className="finding-panel question-evidence-card" aria-labelledby="question-evidence-h3">
        <div className="finding-heading">
          <div><p className="eyebrow">{t.h3}</p><h4 id="question-evidence-h3">{t.h3Description}</h4></div>
          <span className="finding-evidence-tag">n = {selected.seed_count} · {t.primary}</span>
        </div>
        <label className="question-evidence-select">
          <span>{t.comparison}</span>
          <select value={comparison} onChange={(event) => setComparison(event.target.value as H3Comparison)}>
            <option value="persistence">{t.mapPersistence}</option>
            <option value="scalar_ar">{t.mapAr}</option>
          </select>
        </label>
        <div className="question-evidence-estimate">
          <div><span>{comparisonLabel} · MAE</span><strong>{number(selected.mean_delta, locale, 7)}</strong></div>
          <div><span>{t.interval}</span><strong>[{number(selected.ci95_low, locale, 7)}, {number(selected.ci95_high, locale, 7)}]</strong></div>
        </div>
        <p className="question-evidence-note">{comparisonDescription}</p>
        <div className="question-evidence-table-wrap">
          <table className="question-evidence-table">
            <thead><tr><th scope="col">{t.condition}</th><th scope="col">{t.map}</th><th scope="col">{t.persistence}</th><th scope="col">{t.ar}</th></tr></thead>
            <tbody>{displayedConditions.map(({ condition, row }) =>
              <tr key={condition} className={row.region === "extrapolation" ? "is-extrapolation" : undefined}>
                <th scope="row"><span>{conditionLabels[condition]}</span><small>{row.region === "extrapolation" ? t.extrapolation : t.primary}</small></th>
                <td>{number(row.mae_map, locale, 5)}</td><td>{number(row.mae_persistence, locale, 5)}</td><td>{number(row.mae_scalar_ar, locale, 5)}</td>
              </tr>
            )}</tbody>
          </table>
        </div>
        <div className="question-evidence-mobile-rows" role="list" aria-label={t.condition}>
          {displayedConditions.map(({ condition, row }) => <article key={condition} role="listitem" className={row.region === "extrapolation" ? "is-extrapolation" : undefined}>
            <h5>{conditionLabels[condition]} <small>{row.region === "extrapolation" ? t.extrapolation : t.primary}</small></h5>
            <dl>
              <div><dt>{t.map}</dt><dd>{number(row.mae_map, locale, 5)}</dd></div>
              <div><dt>{t.persistence}</dt><dd>{number(row.mae_persistence, locale, 5)}</dd></div>
              <div><dt>{t.ar}</dt><dd>{number(row.mae_scalar_ar, locale, 5)}</dd></div>
            </dl>
          </article>)}
        </div>
        <p className="question-evidence-note">{t.h3Limit}</p>
        <a className="finding-foot-link" href={researchDataFiles.h3ByCondition.url}>{t.sourceH3} ↗</a>
      </article>
    </div>
  </div>;
}
