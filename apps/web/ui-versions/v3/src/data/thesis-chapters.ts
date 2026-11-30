import type { Locale } from "@tesis/content";

export type ThesisChapter = { id: string; title: string; summary: string; page: number };

// PDF fragment pages correspond to the paired manuscript PDFs built from thesis/main.tex.
// Update this map whenever a paired language build changes the page layout.
export const thesisChapters: Record<Locale, ThesisChapter[]> = {
  en: [
    { id: "00", title: "Notation and glossary", summary: "Symbols, market terms, agents, price mechanics, experiments, and inference language.", page: 10 },
    { id: "01", title: "Introduction", summary: "Defines the CEX reference, DEX pool, tracking error, study question, and limits.", page: 13 },
    { id: "02", title: "Problem statement and state of the art", summary: "Reviews the bounded problem, AMM mechanics, arbitrage, liquidity withdrawal, reduced models, and the research gap.", page: 15 },
    { id: "03", title: "Justification and contribution", summary: "Explains why an analytical benchmark and a controlled synthetic comparison are useful.", page: 21 },
    { id: "04", title: "Analytical propositions and evaluation questions", summary: "States the two propositions and separates them from the simulation questions.", page: 23 },
    { id: "05", title: "Objectives", summary: "Connects the general and specific objectives to the evidence required.", page: 24 },
    { id: "06", title: "Methodology", summary: "Specifies the pool, agents, action order, experimental design, metrics, and verification.", page: 25 },
    { id: "07", title: "Results", summary: "Reports the analytical benchmark, confirmatory grid, withdrawal analysis, and reduced-map comparisons.", page: 33 },
    { id: "08", title: "Discussion and conclusions", summary: "Interprets the results within the synthetic model and distinguishes conclusions by objective.", page: 46 },
    { id: "09", title: "Future work", summary: "Lists the extensions needed before making claims about market operation.", page: 50 },
    { id: "10", title: "Bibliography", summary: "Lists cited research and technical sources.", page: 52 },
    { id: "11", title: "Technical annexes", summary: "Documents the model, execution contract, archived run, verification, and sensitivity protocols.", page: 57 }
  ],
  es: [
    { id: "00", title: "Notación y glosario", summary: "Símbolos, términos de mercado, agentes, mecánica de precios, experimentos e inferencia.", page: 10 },
    { id: "01", title: "Introducción", summary: "Define la referencia CEX, la piscina DEX, el error de seguimiento, la pregunta y los límites.", page: 13 },
    { id: "02", title: "Planteamiento del problema y estado del arte", summary: "Revisa el problema acotado, la mecánica AMM, el arbitraje, el retiro de liquidez, los mapas reducidos y la brecha.", page: 15 },
    { id: "03", title: "Justificación y aporte", summary: "Explica la utilidad de un referente analítico y una comparación sintética controlada.", page: 21 },
    { id: "04", title: "Proposiciones analíticas y preguntas de evaluación", summary: "Formula las dos proposiciones y las distingue de las preguntas de simulación.", page: 23 },
    { id: "05", title: "Objetivos", summary: "Relaciona los objetivos general y específicos con la evidencia necesaria.", page: 25 },
    { id: "06", title: "Metodología", summary: "Especifica la piscina, los agentes, el orden de acciones, el diseño experimental, las métricas y la verificación.", page: 27 },
    { id: "07", title: "Resultados", summary: "Informa el referente analítico, la grilla de confirmación, el análisis del retiro y las comparaciones de mapas reducidos.", page: 36 },
    { id: "08", title: "Discusión y conclusiones", summary: "Interpreta los resultados dentro del modelo sintético y separa las conclusiones por objetivo.", page: 49 },
    { id: "09", title: "Trabajo futuro", summary: "Enumera extensiones necesarias antes de formular afirmaciones sobre la operación de mercados.", page: 53 },
    { id: "10", title: "Bibliografía", summary: "Lista las fuentes de investigación y técnicas citadas.", page: 55 },
    { id: "11", title: "Anexos técnicos", summary: "Documenta el modelo, el contrato de ejecución, la corrida archivada, la verificación y los protocolos de sensibilidad.", page: 60 }
  ]
};
