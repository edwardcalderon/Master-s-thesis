import type { Locale } from "@tesis/content";
import { researchDataFiles, type ResearchDataKey } from "../research/researchDataFiles";

const copy = {
  en: {
    columns: ["Claim or question", "Evidence and basis", "Scope and limit", "Data"],
    rows: [
      { claim: "Proposition 1 · ideal correction", type: "Exact bound + Monte Carlo comparison", basis: "Fee-free pool; 300 paths per grid cell.", limit: "Excludes order flow; not a recovery-time forecast.", source: "H1 benchmark", dataKey: "idealBenchmark" },
      { claim: "Main-grid recovery", type: "Confirmatory simulation", basis: "13,500 paths; three depths, shocks, and five policies.", limit: "Synthetic policy comparison; no market calibration.", source: "Recovery grid", dataKey: "recoveryGrid" },
      { claim: "Proposition 2 · return persistence", type: "Path-wise sufficient condition", basis: "Realized displacement Δ compared with available correction δ.", limit: "R > 1 removes the guarantee; it does not predict an exit.", source: "Pressure diagnostics", dataKey: "pressureDiagnostics" },
      { claim: "Question A · later departures", type: "Exploratory paired replay", basis: "9,000 archived paths replayed; 7,200 metrics matched.", limit: "Reuses seeds; no independent confirmation or causal estimate.", source: "Question A results", dataKey: "questionAWebData" },
      { claim: "Configured recovery pressure", type: "Held-out synthetic prediction", basis: "425 fitting and 151 held-out cells; five-tick outcome.", limit: "No gain over the specified additive raw-input model.", source: "Confirmation predictions", dataKey: "pressurePredictions" },
      { claim: "Realized event-flow pressure", type: "Held-out synthetic prediction", basis: "45,300 paths; 38,646 eligible.", limit: "The interval spans zero; synthetic and recovery-conditioned.", source: "Confirmation predictions", dataKey: "realizedFlowPredictions" },
      { claim: "Question B · reduced-map prediction", type: "Held-out synthetic evaluation", basis: "300 selection and 300 new confirmation seeds; unseen cells.", limit: "Uses realized future CEX; not a real-time forecast.", source: "Question B results", dataKey: "questionBWebData" }
    ],
    caption: "Claims, evaluation basis, scope, and downloadable source data.",
    runLabel: "Main confirmatory simulation",
    runId: "cex-dex-confirm-5b06486d695e",
    checksums: "The run manifest records input and output SHA-256 hashes.",
    download: "Download data",
    manifest: "Download run manifest"
  },
  es: {
    columns: ["Afirmación o pregunta", "Evidencia y base", "Alcance y límite", "Datos"],
    rows: [
      { claim: "Proposición 1 · corrección ideal", type: "Cota exacta + comparación Monte Carlo", basis: "Piscina sin comisiones; 300 trayectorias por celda.", limit: "Excluye órdenes; no pronostica el tiempo de recuperación.", source: "Referente H1", dataKey: "idealBenchmark" },
      { claim: "Recuperación en la grilla principal", type: "Simulación de confirmación", basis: "13 500 trayectorias; tres profundidades, choques y cinco políticas.", limit: "Comparación sintética; sin calibración de mercado.", source: "Grilla de recuperación", dataKey: "recoveryGrid" },
      { claim: "Proposición 2 · persistencia del retorno", type: "Condición suficiente por trayectoria", basis: "Desplazamiento realizado Δ frente a corrección disponible δ.", limit: "R > 1 elimina la garantía; no pronostica una salida.", source: "Diagnósticos de presión", dataKey: "pressureDiagnostics" },
      { claim: "Pregunta A · salidas posteriores", type: "Repetición pareada exploratoria", basis: "9 000 trayectorias archivadas repetidas; 7 200 métricas cotejadas.", limit: "Reutiliza semillas; no es confirmación independiente ni estimación causal.", source: "Resultados de la pregunta A", dataKey: "questionAWebData" },
      { claim: "Presión configurada en la recuperación", type: "Predicción sintética reservada", basis: "425 celdas de ajuste y 151 reservadas; resultado a cinco ticks.", limit: "Sin mejora frente al modelo aditivo especificado.", source: "Predicciones de confirmación", dataKey: "pressurePredictions" },
      { claim: "Presión del flujo realizado", type: "Predicción sintética reservada", basis: "45 300 trayectorias; 38 646 elegibles.", limit: "El intervalo incluye cero; resultado sintético y condicionado a recuperación.", source: "Predicciones de confirmación", dataKey: "realizedFlowPredictions" },
      { claim: "Pregunta B · predicción con mapas reducidos", type: "Evaluación sintética reservada", basis: "300 semillas de selección y 300 nuevas de confirmación; celdas no vistas.", limit: "Usa la trayectoria futura realizada del CEX; no es un pronóstico en tiempo real.", source: "Resultados de la pregunta B", dataKey: "questionBWebData" }
    ],
    caption: "Afirmaciones, base de evaluación, alcance y datos fuente descargables.",
    runLabel: "Simulación principal de confirmación",
    runId: "cex-dex-confirm-5b06486d695e",
    checksums: "El manifiesto registra los hashes SHA-256 de entradas y resultados.",
    download: "Descargar datos",
    manifest: "Descargar manifiesto de ejecución"
  }
} satisfies Record<Locale, {
  columns: string[];
  rows: { claim: string; type: string; basis: string; limit: string; source: string; dataKey: ResearchDataKey }[];
  caption: string;
  runLabel: string;
  runId: string;
  checksums: string;
  download: string;
  manifest: string;
}>;

function DownloadIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 19h16" /></svg>;
}

export default function EvidenceLedger({ locale }: { locale: Locale }) {
  const words = copy[locale];
  return <div className="evidence-ledger-wrap">
    <table className="evidence-ledger">
      <caption>{words.caption}</caption>
      <thead><tr>{words.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
      <tbody>{words.rows.map((row) => {
        const file = researchDataFiles[row.dataKey];
        return <tr key={row.claim}>
          <th scope="row"><strong>{row.claim}</strong><span>{row.type}</span></th>
          <td data-label={words.columns[1]}>{row.basis}</td>
          <td data-label={words.columns[2]}>{row.limit}</td>
          <td data-label={words.columns[3]}><a className="evidence-data-download" href={file.url} download={file.filename} aria-label={`${words.download}: ${file.filename}`} title={`${words.download}: ${file.filename}`}><span>{row.source}</span><DownloadIcon /></a></td>
        </tr>;
      })}</tbody>
    </table>
    <div className="evidence-run-record"><span className="mono">{words.runLabel}</span><strong>{words.runId}</strong><p>{words.checksums}</p><a href={researchDataFiles.mainRunManifest.url} download={researchDataFiles.mainRunManifest.filename}>{words.manifest}<DownloadIcon /></a></div>
  </div>;
}
