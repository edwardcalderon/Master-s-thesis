import type { Locale } from "@tesis/content";
import { researchDataFiles, type ResearchDataKey } from "./researchDataFiles";

const content = {
  en: {
    eyebrow: "DATA DOWNLOADS · MANUSCRIPT AND WEBSITE",
    title: "Files behind the published results.",
    intro: "Download the data files used by thesis figures and website findings. CSV.GZ files contain path-level records; CSV summaries aggregate simulation runs.",
    browseAll: "Browse all data and manifests",
    download: "Download",
    groups: [
      {
        title: "Main results",
        items: [
          { key: "trajectorySummary", title: "Representative trajectories", detail: "Aggregated series · thesis figures" },
          { key: "idealBenchmark", title: "Ideal correction benchmark", detail: "Proposition 1 · analytical comparison" },
          { key: "recoveryGrid", title: "Main recovery grid", detail: "Cell summaries · 13,500 paths" },
          { key: "pressureDiagnostics", title: "Pressure diagnostics", detail: "Proposition 2 · event-level inputs" },
        ],
      },
      {
        title: "Question A · sensitivity",
        items: [
          { key: "postRecovery", title: "Post-recovery outcomes", detail: "Exploratory archived-seed replay" },
          { key: "factorialPaths", title: "Factorial path summaries", detail: "Per-path records · compressed" },
          { key: "withdrawalPaths", title: "Withdrawal-study paths", detail: "Confirmation records · compressed" },
          { key: "withdrawalContrasts", title: "Paired withdrawal contrasts", detail: "Matched simulator conditions" },
        ],
      },
      {
        title: "Question B · prediction",
        items: [
          { key: "pressurePredictions", title: "Configured-pressure predictions", detail: "Held-out paths · confirmation" },
          { key: "realizedFlowPredictions", title: "Realized-flow predictions", detail: "Held-out paths · confirmation" },
          { key: "hybridDepth", title: "Reduced map by depth", detail: "Thesis comparison data" },
          { key: "hybridShockDepth", title: "Reduced map by shock and depth", detail: "Thesis comparison data" },
        ],
      },
      {
        title: "Website data and provenance",
        items: [
          { key: "questionAWebData", title: "Question A web findings", detail: "JSON loaded by the website" },
          { key: "questionBWebData", title: "Question B web findings", detail: "JSON loaded by the website" },
          { key: "flowWithdrawalSummary", title: "Flow and withdrawal summary", detail: "Interactive website chart" },
          { key: "mainRunManifest", title: "Main run manifest", detail: "Run inputs and SHA-256 hashes" },
          { key: "hybridRunManifest", title: "Reduced-map manifest", detail: "Export provenance and hashes" },
        ],
      },
    ],
    labLabel: "BROWSER LAB · SEPARATE MODEL",
    labText: "The lab recalculates a deterministic scenario from its controls; it does not read these Monte Carlo result files. Its JSON export records the selected inputs and computed outputs.",
    openLab: "Open the lab",
    modelSource: "Model source",
    github: "GitHub source file",
  },
  es: {
    eyebrow: "DESCARGA DE DATOS · MANUSCRITO Y SITIO WEB",
    title: "Archivos que sustentan los resultados.",
    intro: "Descarga los datos usados en las figuras de la tesis y los hallazgos del sitio. Los CSV.GZ contienen registros por trayectoria; los CSV resumen corridas de simulación.",
    browseAll: "Ver todos los datos y manifiestos",
    download: "Descargar",
    groups: [
      {
        title: "Resultados principales",
        items: [
          { key: "trajectorySummary", title: "Trayectorias representativas", detail: "Series agregadas · figuras de tesis" },
          { key: "idealBenchmark", title: "Referente de corrección ideal", detail: "Proposición 1 · comparación analítica" },
          { key: "recoveryGrid", title: "Grilla principal de recuperación", detail: "Resúmenes por celda · 13 500 trayectorias" },
          { key: "pressureDiagnostics", title: "Diagnósticos de presión", detail: "Proposición 2 · entradas por evento" },
        ],
      },
      {
        title: "Pregunta A · sensibilidad",
        items: [
          { key: "postRecovery", title: "Resultados posrecuperación", detail: "Repetición exploratoria de semillas archivadas" },
          { key: "factorialPaths", title: "Trayectorias factoriales", detail: "Registros por trayectoria · comprimidos" },
          { key: "withdrawalPaths", title: "Trayectorias con retiros", detail: "Registros de confirmación · comprimidos" },
          { key: "withdrawalContrasts", title: "Contrastes pareados de retiro", detail: "Condiciones emparejadas del simulador" },
        ],
      },
      {
        title: "Pregunta B · predicción",
        items: [
          { key: "pressurePredictions", title: "Predicciones de presión configurada", detail: "Trayectorias reservadas · confirmación" },
          { key: "realizedFlowPredictions", title: "Predicciones de flujo realizado", detail: "Trayectorias reservadas · confirmación" },
          { key: "hybridDepth", title: "Mapa reducido por profundidad", detail: "Datos de comparación de la tesis" },
          { key: "hybridShockDepth", title: "Mapa por choque y profundidad", detail: "Datos de comparación de la tesis" },
        ],
      },
      {
        title: "Datos del sitio y procedencia",
        items: [
          { key: "questionAWebData", title: "Hallazgos web de la pregunta A", detail: "JSON cargado por el sitio" },
          { key: "questionBWebData", title: "Hallazgos web de la pregunta B", detail: "JSON cargado por el sitio" },
          { key: "flowWithdrawalSummary", title: "Resumen de flujo y retiro", detail: "Gráfico interactivo del sitio" },
          { key: "mainRunManifest", title: "Manifiesto de la corrida principal", detail: "Entradas y hashes SHA-256" },
          { key: "hybridRunManifest", title: "Manifiesto de mapas reducidos", detail: "Procedencia de exportación y hashes" },
        ],
      },
    ],
    labLabel: "LABORATORIO EN EL NAVEGADOR · MODELO SEPARADO",
    labText: "El laboratorio recalcula un escenario determinista a partir de sus controles; no lee estos archivos de resultados Monte Carlo. La exportación JSON registra las entradas seleccionadas y los resultados calculados.",
    openLab: "Abrir el laboratorio",
    modelSource: "Código del modelo",
    github: "Archivo fuente en GitHub",
  },
} satisfies Record<Locale, {
  eyebrow: string;
  title: string;
  intro: string;
  browseAll: string;
  download: string;
  groups: { title: string; items: { key: ResearchDataKey; title: string; detail: string }[] }[];
  labLabel: string;
  labText: string;
  openLab: string;
  modelSource: string;
  github: string;
}>;

function DownloadIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 19h16" />
  </svg>;
}

function ModelIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
    <path d="m4.5 7.5 7.5 4.3 7.5-4.3M12 12v9" />
  </svg>;
}

export default function ReproducibilityData({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <section className="reproduce-data" aria-labelledby="reproduce-data-title">
    <header className="reproduce-data-heading">
      <div>
        <span className="mono">{t.eyebrow}</span>
        <h3 id="reproduce-data-title">{t.title}</h3>
        <p>{t.intro}</p>
      </div>
      <a className="reproduce-browse-link" href="https://github.com/edwardcalderon/Master-s-thesis/tree/main/thesis/figures/data" target="_blank" rel="noreferrer">
        {t.browseAll}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 4h6v6m0-6-9 9M18 13v6H5V6h6" /></svg>
      </a>
    </header>

    <div className="reproduce-data-groups">
      {t.groups.map((group, index) => <section className="reproduce-data-group" key={group.title} aria-label={group.title}>
        <h4><span>{String(index + 1).padStart(2, "0")}</span>{group.title}</h4>
        <ul>
          {group.items.map((item) => {
            const file = researchDataFiles[item.key];
            return <li key={item.key}>
              <span className="reproduce-data-kind" aria-hidden="true">{file.format === "JSON" ? "{}" : "↗"}</span>
              <span className="reproduce-data-copy"><strong>{item.title}</strong><small>{item.detail}</small></span>
              <a className="reproduce-data-download" href={file.url} download={file.filename} aria-label={`${t.download}: ${file.filename} · ${item.title}`} title={`${t.download} ${file.filename}`}><DownloadIcon /></a>
            </li>;
          })}
        </ul>
      </section>)}
    </div>

    <aside className="reproduce-lab-note">
      <span className="reproduce-lab-icon"><ModelIcon /></span>
      <div><span className="mono">{t.labLabel}</span><p>{t.labText}</p></div>
      <div className="reproduce-lab-actions">
        <a href="#model">{t.openLab}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h13m-5-6 6 6-6 6" /></svg></a>
        <a href="https://github.com/edwardcalderon/Master-s-thesis/blob/main/apps/web/src/features/playground/model.ts" target="_blank" rel="noreferrer">{t.modelSource}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 4h6v6m0-6-9 9M18 13v6H5V6h6" /></svg></a>
      </div>
    </aside>
  </section>;
}
