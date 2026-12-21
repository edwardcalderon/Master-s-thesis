import type { Locale } from "@tesis/content";
import { researchDataFiles, type ResearchDataKey } from "./researchDataFiles";

const content = {
  en: {
    eyebrow: "CURATED DATA · REPOSITORY SOURCES",
    title: "Primary results, linked at source.",
    intro: "These selected files support the main thesis findings. Exploratory runs and intermediate records remain in the complete repository archive.",
    browseAll: "Browse all repository data",
    openFile: "Open source file",
    groups: [
      {
        title: "Core thesis results",
        items: [
          { key: "confirmatoryInference", title: "Paired contrasts", detail: "Five comparisons · 95% intervals" },
          { key: "cellBreakdown", title: "Contrasts by depth and shock", detail: "Cell means and standard deviations" },
          { key: "recoveryGrid", title: "Main recovery grid", detail: "Cell summaries · 13,500 paths" },
          { key: "idealBenchmark", title: "Ideal correction benchmark", detail: "Proposition 1 · bound and simulation" },
          { key: "pressureDiagnostics", title: "Persistence diagnostics", detail: "Proposition 2 · event-level inputs" },
          { key: "trajectorySummaries", title: "Aggregate trajectory series", detail: "Ticks 0–20 · five policies · 900 paths per depth" },
        ],
      },
      {
        title: "Prediction and provenance",
        items: [
          { key: "pressurePredictions", title: "Configured-pressure confirmation", detail: "Supporting analysis B · held-out predictions" },
          { key: "realizedFlowPredictions", title: "Realized-flow confirmation", detail: "Supporting analysis B · held-out predictions" },
          { key: "postRecovery", title: "Exploratory replay after recovery", detail: "Eligible pairs and 95% intervals" },
          { key: "reviewManifest", title: "Replay manifest", detail: "Archived seeds and eligibility protocol" },
          { key: "mainRunManifest", title: "Main run manifest", detail: "Inputs and SHA-256 checks" },
        ],
      },
    ],
    labLabel: "BROWSER LAB · SEPARATE MODEL",
    labText: "The lab recalculates a deterministic scenario from its controls; it does not read these Monte Carlo result files. Its JSON export records the selected inputs and computed outputs.",
    openLab: "Open the lab",
    modelSource: "Model source",
  },
  es: {
    eyebrow: "DATOS SELECCIONADOS · FUENTES DEL REPOSITORIO",
    title: "Resultados principales, enlazados en su origen.",
    intro: "Estos archivos seleccionados respaldan los hallazgos centrales de la tesis. Las corridas exploratorias y los registros intermedios permanecen en el archivo completo del repositorio.",
    browseAll: "Ver todos los datos del repositorio",
    openFile: "Abrir archivo fuente",
    groups: [
      {
        title: "Resultados centrales de la tesis",
        items: [
          { key: "confirmatoryInference", title: "Contrastes pareados", detail: "Cinco comparaciones · intervalos del 95 %" },
          { key: "cellBreakdown", title: "Contrastes por profundidad y choque", detail: "Medias y desviaciones estándar por celda" },
          { key: "recoveryGrid", title: "Grilla principal de recuperación", detail: "Resúmenes por celda · 13 500 trayectorias" },
          { key: "idealBenchmark", title: "Referente de corrección ideal", detail: "Proposición 1 · cota y simulación" },
          { key: "pressureDiagnostics", title: "Diagnósticos de persistencia", detail: "Proposición 2 · entradas por evento" },
          { key: "trajectorySummaries", title: "Series agregadas por tick", detail: "Ticks 0–20 · cinco políticas · 900 trayectorias por profundidad" },
        ],
      },
      {
        title: "Predicción y procedencia",
        items: [
          { key: "pressurePredictions", title: "Confirmación de presión configurada", detail: "Análisis de apoyo B · predicciones reservadas" },
          { key: "realizedFlowPredictions", title: "Confirmación de flujo realizado", detail: "Análisis de apoyo B · predicciones reservadas" },
          { key: "postRecovery", title: "Repetición exploratoria tras la recuperación", detail: "Pares elegibles e intervalos del 95 %" },
          { key: "reviewManifest", title: "Manifiesto de la repetición", detail: "Semillas archivadas y protocolo de elegibilidad" },
          { key: "mainRunManifest", title: "Manifiesto de la corrida principal", detail: "Entradas y verificaciones SHA-256" },
        ],
      },
    ],
    labLabel: "LABORATORIO EN EL NAVEGADOR · MODELO SEPARADO",
    labText: "El laboratorio recalcula un escenario determinista a partir de sus controles; no lee estos archivos de resultados Monte Carlo. La exportación JSON registra las entradas seleccionadas y los resultados calculados.",
    openLab: "Abrir el laboratorio",
    modelSource: "Código del modelo",
  },
} satisfies Record<Locale, {
  eyebrow: string;
  title: string;
  intro: string;
  browseAll: string;
  openFile: string;
  groups: { title: string; items: { key: ResearchDataKey; title: string; detail: string }[] }[];
  labLabel: string;
  labText: string;
  openLab: string;
  modelSource: string;
}>;

function ExternalIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M14 4h6v6m0-6-9 9M18 13v6H5V6h6" />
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
        {t.browseAll}<ExternalIcon />
      </a>
    </header>

    <div className="reproduce-data-groups">
      {t.groups.map((group, index) => <section className="reproduce-data-group" key={group.title} aria-label={group.title}>
        <h4><span>{String(index + 1).padStart(2, "0")}</span>{group.title}</h4>
        <ul>
          {group.items.map((item) => {
            const file = researchDataFiles[item.key];
            return <li key={item.key}>
              <span className="reproduce-data-kind" aria-hidden="true">{file.format}</span>
              <span className="reproduce-data-copy"><strong>{item.title}</strong><small>{item.detail}</small></span>
              <a className="reproduce-data-open" href={file.url} target="_blank" rel="noreferrer" aria-label={`${t.openFile}: ${file.filename} · ${item.title}`} title={`${t.openFile}: ${file.filename}`}><ExternalIcon /></a>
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
        <a href="https://github.com/edwardcalderon/Master-s-thesis/blob/main/apps/web/src/features/playground/model.ts" target="_blank" rel="noreferrer">{t.modelSource}<ExternalIcon /></a>
      </div>
    </aside>
  </section>;
}
