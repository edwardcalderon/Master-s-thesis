import type { Locale } from "@tesis/content";
import { researchDataFiles as files } from "../research/researchDataFiles";

const references = {
  idealBenchmark: { data: files.idealBenchmark, manifest: files.revisionManifest },
  recoveryGrid: { data: files.recoveryGrid, manifest: files.mainRunManifest },
  pressureDiagnostics: { data: files.pressureDiagnostics, manifest: files.revisionManifest },
  postRecovery: { data: files.postRecovery, manifest: files.reviewManifest },
  pressurePredictions: { data: files.pressurePredictions, manifest: files.configuredManifest },
  realizedFlowPredictions: { data: files.realizedFlowPredictions, manifest: files.flowManifest },
  hybridResults: { data: files.hybridResults, manifest: files.hybridManifest },
};

const copy = {
  en: {
    columns: ["Claim or question", "Evidence and basis", "Scope and limit", "Source reference"],
    rows: [
      { ...references.idealBenchmark, claim: "Proposition 1 · ideal correction", type: "Exact bound + Monte Carlo comparison", basis: "Fee-free pool; 300 paths per grid cell.", limit: "Excludes order flow; not a recovery-time forecast.", source: "H1 benchmark" },
      { ...references.recoveryGrid, claim: "Main-grid recovery", type: "Confirmatory simulation", basis: "13,500 paths; three depths, shocks, and five policies.", limit: "Synthetic policy comparison; no market calibration.", source: "Recovery grid" },
      { ...references.pressureDiagnostics, claim: "Proposition 2 · return persistence", type: "Path-wise sufficient condition", basis: "Realized displacement Δ compared with available correction δ.", limit: "R > 1 removes the guarantee; it does not predict an exit.", source: "Pressure diagnostics" },
      { ...references.postRecovery, claim: "Supporting analysis A · later departures", type: "Exploratory paired replay", basis: "9,000 archived paths replayed; 7,200 metrics matched.", limit: "Reuses seeds; no independent confirmation or causal estimate.", source: "Withdrawal re-execution results" },
      { ...references.pressurePredictions, claim: "Configured recovery pressure", type: "Held-out synthetic prediction", basis: "425 fitting and 151 held-out cells; five-tick outcome.", limit: "No gain over the specified additive raw-input model.", source: "Configured-pressure confirmation" },
      { ...references.realizedFlowPredictions, claim: "Realized event-flow pressure", type: "Held-out synthetic prediction", basis: "45,300 paths; 38,646 eligible; log-loss Δ +0.000585; Brier Δ +0.000243.", limit: "Log-loss interval spans zero; Brier favors raw inputs; no market validation.", source: "Realized-flow confirmation" },
      { ...references.hybridResults, claim: "Supporting analysis B · reduced-map prediction", type: "Held-out synthetic evaluation", basis: "300 selection and 300 new confirmation seeds; unseen cells.", limit: "Uses realized future CEX; not a real-time forecast.", source: "Reduced-map results" },
    ],
    caption: "Claims, evaluation basis, scope, and source records.",
    runLabel: "Main confirmatory simulation",
    runId: "cex-dex-confirm-5b06486d695e",
    checksums: "The run manifest records input and output SHA-256 hashes.",
    dataIndex: "View selected files and complete archive",
  },
  es: {
    columns: ["Afirmación o pregunta", "Evidencia y base", "Alcance y límite", "Referencia de origen"],
    rows: [
      { ...references.idealBenchmark, claim: "Proposición 1 · corrección ideal", type: "Cota exacta + comparación Monte Carlo", basis: "Piscina sin comisiones; 300 trayectorias por celda.", limit: "Excluye órdenes; no pronostica el tiempo de recuperación.", source: "Referente H1" },
      { ...references.recoveryGrid, claim: "Recuperación en la grilla principal", type: "Simulación de confirmación", basis: "13 500 trayectorias; tres profundidades, choques y cinco políticas.", limit: "Comparación sintética; sin calibración de mercado.", source: "Grilla de recuperación" },
      { ...references.pressureDiagnostics, claim: "Proposición 2 · persistencia del retorno", type: "Condición suficiente por trayectoria", basis: "Desplazamiento realizado Δ frente a corrección disponible δ.", limit: "R > 1 elimina la garantía; no pronostica una salida.", source: "Diagnósticos de presión" },
      { ...references.postRecovery, claim: "Análisis de apoyo A · salidas posteriores", type: "Repetición pareada exploratoria", basis: "9 000 trayectorias archivadas repetidas; 7 200 métricas cotejadas.", limit: "Reutiliza semillas; no es confirmación independiente ni estimación causal.", source: "Resultados de la reejecución del retiro" },
      { ...references.pressurePredictions, claim: "Presión configurada en la recuperación", type: "Predicción sintética reservada", basis: "425 celdas de ajuste y 151 reservadas; resultado a cinco ticks.", limit: "Sin mejora frente al modelo aditivo especificado.", source: "Confirmación de presión configurada" },
      { ...references.realizedFlowPredictions, claim: "Presión del flujo realizado", type: "Predicción sintética reservada", basis: "45 300 trayectorias; 38 646 elegibles; Δ log loss +0.000585; Δ Brier +0.000243.", limit: "El intervalo de log loss incluye cero; Brier favorece el modelo original; sin validación de mercado.", source: "Confirmación de flujo realizado" },
      { ...references.hybridResults, claim: "Análisis de apoyo B · predicción con mapas reducidos", type: "Evaluación sintética reservada", basis: "300 semillas de selección y 300 nuevas de confirmación; celdas no vistas.", limit: "Usa la trayectoria futura realizada del CEX; no es un pronóstico en tiempo real.", source: "Resultados de los mapas reducidos" },
    ],
    caption: "Afirmaciones, base de evaluación, alcance y referencias de origen.",
    runLabel: "Simulación principal de confirmación",
    runId: "cex-dex-confirm-5b06486d695e",
    checksums: "El manifiesto registra hashes SHA-256 de entradas y resultados.",
    dataIndex: "Ver archivos seleccionados y archivo completo",
  },
} satisfies Record<Locale, {
  columns: string[];
  rows: { data: { url: string }; manifest: { url: string }; claim: string; type: string; basis: string; limit: string; source: string }[];
  caption: string;
  runLabel: string;
  runId: string;
  checksums: string;
  dataIndex: string;
}>;

export default function EvidenceLedger({ locale }: { locale: Locale }) {
  const words = copy[locale];
  return <div className="evidence-ledger-wrap">
    <table className="evidence-ledger">
      <caption>{words.caption}</caption>
      <thead><tr>{words.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
      <tbody>{words.rows.map((row) => <tr key={row.claim}>
        <th scope="row"><strong>{row.claim}</strong><span>{row.type}</span></th>
        <td data-label={words.columns[1]}>{row.basis}</td>
        <td data-label={words.columns[2]}>{row.limit}</td>
        <td data-label={words.columns[3]}><div className="evidence-data-reference">
          <a href={row.data.url} target="_blank" rel="noreferrer">{row.source} ↗</a>
          <a href={row.manifest.url} target="_blank" rel="noreferrer">{locale === "es" ? "Manifiesto" : "Manifest"} ↗</a>
        </div></td>
      </tr>)}</tbody>
    </table>
    <div className="evidence-run-record">
      <span className="mono">{words.runLabel}</span>
      <strong>{words.runId}</strong>
      <p>{words.checksums}</p>
      <a href="#reproduce-data-title">{words.dataIndex}</a>
    </div>
  </div>;
}
