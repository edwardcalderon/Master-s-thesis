import type { Locale } from "@tesis/content";

const copy = {
  en: {
    columns: ["Claim or question", "Evidence type and basis", "Scope and limit", "Source"],
    rows: [
      { claim: "Proposition 1 · ideal correction", type: "Exact algebra + Monte Carlo comparison", basis: "Fee-free, isolated-pool bound; 300 paths per main-grid cell.", limit: "The ideal deadline excludes order flow and is not a recovery-time forecast.", source: "H1 benchmark CSV", href: "thesis/figures/data/h1_ideal_vs_simulated.csv" },
      { claim: "Main-grid recovery", type: "Confirmatory simulator summary", basis: "13,500 paths; three depths, three shocks and five operating conditions.", limit: "Synthetic policy comparison; no market-data calibration.", source: "Cell summary CSV", href: "thesis/figures/data/recovery_by_cell.csv" },
      { claim: "Proposition 2 · return persistence", type: "Path-wise sufficient condition and corollary", basis: "Uses realized non-arbitrage displacement Δ and active correction δ for each tick.", limit: "Nominal order-size ratios are diagnostics. R > 1 removes the guarantee but does not prove departure.", source: "Pressure diagnostics", href: "thesis/figures/data/pressure_ratio_diagnostic.csv" },
      { claim: "Question A · withdrawal and later departures", type: "Exploratory paired replay", basis: "Seeds 2000–2299; 9,000 paths replayed and 7,200 archived metrics matched exactly; no new seeds.", limit: "Reuses archived streams; it is not an independent confirmation or a causal decomposition.", source: "Exploratory analysis record", href: "apps/web/src/data/h2-review-findings.json" },
      { claim: "Configured recovery pressure ratio", type: "Held-out synthetic prediction", basis: "425 fitting and 151 held-out factor cells; five-tick outcome after sustained return.", limit: "Did not improve the specified additive raw-input model; eligible-path result within the simulator.", source: "Pressure-ratio evidence", href: "thesis/figures/data/pressure_ratio_prediction/README.md" },
      { claim: "Realized event-flow ratio", type: "Held-out synthetic prediction · v0.8.10-r2", basis: "45,300 paths; 38,646 eligible; log-loss Δ +0.00026 and Brier Δ +0.00017.", limit: "The 95% log-loss interval spans zero; 85.3% coverage; no market validation.", source: "Reproducible result package", href: "thesis/figures/data/realized_flow_pressure/README.md" },
      { claim: "Question B · reduced-map prediction", type: "Held-out synthetic evaluation", basis: "300 selection seeds (3000–3299); 300 confirmation seeds (4000–4299), over unseen shock/depth cells.", limit: "Rollouts receive the realized future CEX path. The result is not a real-time forecast or market validation.", source: "Hybrid analysis record", href: "apps/web/src/data/hybrid-findings.json" }
    ],
    caption: "Evidence ledger showing each claim, source type, evaluation basis, and interpretive boundary.",
    runLabel: "Main confirmatory simulation",
    runId: "cex-dex-confirm-5b06486d695e",
    checksums: "Input and exported-artifact SHA-256 values are recorded in the run manifest.",
    github: "Source file"
  },
  es: {
    columns: ["Afirmación o pregunta", "Tipo de evidencia y base", "Alcance y límite", "Fuente"],
    rows: [
      { claim: "Proposición 1 · corrección ideal", type: "Álgebra exacta + comparación Monte Carlo", basis: "Límite de piscina aislada sin comisiones; 300 trayectorias por celda de la grilla principal.", limit: "El plazo ideal excluye el flujo de órdenes y no pronostica el tiempo de recuperación.", source: "CSV del referente H1", href: "thesis/figures/data/h1_ideal_vs_simulated.csv" },
      { claim: "Recuperación en la grilla principal", type: "Resumen del simulador de confirmación", basis: "13 500 trayectorias; tres profundidades, tres choques y cinco condiciones operativas.", limit: "Comparación de políticas sintéticas; sin calibración con datos de mercado.", source: "CSV por celda", href: "thesis/figures/data/recovery_by_cell.csv" },
      { claim: "Proposición 2 · persistencia del retorno", type: "Condición suficiente por trayectoria y corolario", basis: "Usa el desplazamiento no arbitral realizado Δ y la corrección activa δ de cada tick.", limit: "Las razones con tamaños nominales de órdenes son diagnósticos. R > 1 elimina la garantía, pero no demuestra una salida.", source: "Diagnósticos de presión", href: "thesis/figures/data/pressure_ratio_diagnostic.csv" },
      { claim: "Pregunta A · retiro y salidas posteriores", type: "Repetición pareada exploratoria", basis: "Semillas 2000–2299; 9 000 trayectorias repetidas y 7 200 métricas archivadas cotejadas exactamente; sin semillas nuevas.", limit: "Reutiliza flujos archivados; no es una confirmación independiente ni una descomposición causal.", source: "Registro de análisis exploratorio", href: "apps/web/src/data/h2-review-findings.json" },
      { claim: "Razón configurada de presión en recuperación", type: "Predicción sintética reservada", basis: "425 celdas de ajuste y 151 reservadas; resultado a cinco ticks del retorno sostenido.", limit: "No mejoró el modelo aditivo especificado de variables originales; resultado condicionado al simulador.", source: "Evidencia de razón de presión", href: "thesis/figures/data/pressure_ratio_prediction/README.md" },
      { claim: "Razón de flujo realizado por evento", type: "Predicción sintética reservada · v0.8.10-r2", basis: "45 300 trayectorias; 38 646 elegibles; Δ log loss +0.00026 y Δ Brier +0.00017.", limit: "El intervalo del 95 % del log loss incluye cero; cobertura 85.3 %; sin validación de mercado.", source: "Paquete reproducible de resultados", href: "thesis/figures/data/realized_flow_pressure/README.es.md" },
      { claim: "Pregunta B · predicción con mapas reducidos", type: "Evaluación sintética reservada", basis: "300 semillas de selección (3000–3299); 300 semillas de confirmación (4000–4299), en celdas de choque y profundidad no vistas.", limit: "Los rollouts reciben la trayectoria futura realizada del CEX. No es un pronóstico en tiempo real ni una validación de mercado.", source: "Registro de análisis híbrido", href: "apps/web/src/data/hybrid-findings.json" }
    ],
    caption: "Registro de evidencia con las afirmaciones, los tipos de fuente, las bases de evaluación y los límites interpretativos.",
    runLabel: "Simulación principal de confirmación",
    runId: "cex-dex-confirm-5b06486d695e",
    checksums: "El manifiesto de ejecución registra valores SHA-256 de las entradas y los artefactos exportados.",
    github: "Archivo fuente"
  }
} satisfies Record<Locale, {
  columns: string[];
  rows: { claim: string; type: string; basis: string; limit: string; source: string; href: string }[];
  caption: string;
  runLabel: string;
  runId: string;
  checksums: string;
  github: string;
}>;

const repo = "https://github.com/edwardcalderon/Master-s-thesis/blob/main/";

export default function EvidenceLedger({ locale }: { locale: Locale }) {
  const words = copy[locale];
  return <div className="evidence-ledger-wrap">
    <table className="evidence-ledger">
      <caption>{words.caption}</caption>
      <thead><tr>{words.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
      <tbody>{words.rows.map((row) => <tr key={row.claim}>
        <th scope="row"><strong>{row.claim}</strong><span>{row.type}</span></th>
        <td>{row.basis}</td>
        <td>{row.limit}</td>
        <td><a href={`${repo}${row.href}`} target="_blank" rel="noreferrer">{row.source} ↗</a></td>
      </tr>)}</tbody>
    </table>
    <div className="evidence-run-record"><span className="mono">{words.runLabel}</span><strong>{words.runId}</strong><p>{words.checksums}</p><a href={`${repo}thesis/figures/data/manifest.json`} target="_blank" rel="noreferrer">{locale === "es" ? "Manifiesto de ejecución" : "Run manifest"} ↗</a></div>
  </div>;
}
