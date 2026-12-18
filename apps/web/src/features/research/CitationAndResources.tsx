import { useState } from "react";
import type { Locale } from "@tesis/content";

const citation = `@mastersthesis{calderon2026tracking,
  author  = {Calder{\\'o}n Aristiz{\\'a}bal, Edward},
  title   = {Agent-Based Simulation Microworld for Analyzing Emergent Liquidity, Arbitrage, and Risk Dynamics in Hybrid CEX/DEX Crypto Markets},
  school  = {Universidad Nacional de Colombia},
  address = {Medell{\\'i}n, Colombia},
  year    = {2026},
  url     = {https://edwardcalderon.github.io/Master-s-thesis/}
}`;

const copy = {
  en: {
    index: "07",
    title: "Citation and research resources.",
    intro: "The recommended citation is provided with links to the data, notebooks, model implementation, and literature audit.",
    kicker: "CITATION FORMAT",
    citationLabel: "BibTeX",
    copy: "Copy BibTeX",
    copied: "Copied",
    copyFailed: "Copy unavailable",
    resourcesLabel: "RESEARCH MATERIALS",
    resources: [
      { label: "DATA", title: "Figures, CSVs, and manifests", detail: "Cell summaries, diagnostics, and archived run records.", href: "https://github.com/edwardcalderon/Master-s-thesis/tree/main/thesis/figures/data" },
      { label: "NOTEBOOKS", title: "Research notebooks", detail: "Research overview, reproducibility template, and analysis materials.", href: "https://github.com/edwardcalderon/Master-s-thesis/tree/main/notebooks" },
      { label: "MODEL", title: "Simulator and configuration", detail: "Model implementation, experiment settings, and run protocols.", href: "https://github.com/edwardcalderon/Master-s-thesis/tree/main/experiments/cex_dex_mvp" },
      { label: "LITERATURE", title: "Reference audit", detail: "Bibliographic checks and the thesis reference map.", href: "https://github.com/edwardcalderon/Master-s-thesis/tree/main/thesis/literature-audit" }
    ]
  },
  es: {
    index: "07",
    title: "Citación y recursos de investigación.",
    intro: "Se presenta la cita recomendada junto con enlaces a los datos, cuadernos, implementación del modelo y auditoría bibliográfica.",
    kicker: "FORMATO DE CITACIÓN",
    citationLabel: "BibTeX",
    copy: "Copiar BibTeX",
    copied: "Copiado",
    copyFailed: "No se pudo copiar",
    resourcesLabel: "MATERIALES DE INVESTIGACIÓN",
    resources: [
      { label: "DATOS", title: "Figuras, CSV y manifiestos", detail: "Resúmenes por celda, diagnósticos y registros de ejecuciones archivadas.", href: "https://github.com/edwardcalderon/Master-s-thesis/tree/main/thesis/figures/data" },
      { label: "CUADERNOS", title: "Cuadernos de investigación", detail: "Resumen de investigación, plantilla de reproducibilidad y materiales de análisis.", href: "https://github.com/edwardcalderon/Master-s-thesis/tree/main/notebooks" },
      { label: "MODELO", title: "Simulador y configuración", detail: "Implementación del modelo, configuración experimental y protocolos de ejecución.", href: "https://github.com/edwardcalderon/Master-s-thesis/tree/main/experiments/cex_dex_mvp" },
      { label: "LITERATURA", title: "Auditoría de referencias", detail: "Verificación bibliográfica y mapa de referencias de la tesis.", href: "https://github.com/edwardcalderon/Master-s-thesis/tree/main/thesis/literature-audit" }
    ]
  }
} satisfies Record<Locale, {
  index: string;
  title: string;
  intro: string;
  kicker: string;
  citationLabel: string;
  copy: string;
  copied: string;
  copyFailed: string;
  resourcesLabel: string;
  resources: { label: string; title: string; detail: string; href: string }[];
}>;

export default function CitationAndResources({ locale }: { locale: Locale }) {
  const words = copy[locale];
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const copyCitation = async () => {
    try {
      await navigator.clipboard.writeText(citation);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    window.setTimeout(() => setCopyState("idle"), 2200);
  };

  return <section className="citation-section page-pad">
    <div className="section-heading">
      <div className="section-heading-meta"><span className="section-index">{words.index}</span></div>
      <div className="section-heading-main"><h2>{words.title}</h2><p className="section-intro">{words.intro}</p></div>
    </div>
    <div className="citation-layout">
      <article className="citation-card">
        <div className="citation-card-heading"><span className="eyebrow">{words.kicker}</span><span className="mono">{words.citationLabel}</span></div>
        <pre className="citation-code"><code>{citation}</code></pre>
        <button className="citation-copy-button" type="button" onClick={copyCitation}>
          {copyState === "copied" ? words.copied : copyState === "failed" ? words.copyFailed : words.copy}
        </button>
      </article>
      <div className="citation-resources" aria-label={words.resourcesLabel}>
        <p className="eyebrow citation-resources-label">{words.resourcesLabel}</p>
        <div className="citation-resource-grid">
          {words.resources.map((resource) => <a className="citation-resource-card" href={resource.href} target="_blank" rel="noreferrer" key={resource.label}>
            <span className="mono">{resource.label}</span>
            <strong>{resource.title}</strong>
            <small>{resource.detail}</small>
          </a>)}
        </div>
      </div>
    </div>
  </section>;
}
