import type { Locale } from "@tesis/content";
import type { EvidenceView } from "./evidenceData";

const en = {
  modes: { paired: "Paired contrasts", recovery: "Recovery rates", exploratory: "After recovery" },
  fields: { paired: "Contrast", recovery: "Policy", exploratory: "Post-recovery measure" },
  labels: {
    H1_primary: "H1 · High capacity − no arbitrage",
    H1_capacity: "H1 · High capacity − low capacity",
    H2_primary: "H2 · Withdrawal − static liquidity",
    H3_map_vs_persistence: "H3 · Two-state map − persistence",
    H3_map_vs_scalar_ar: "H3 · Two-state map − scalar AR(1)",
    "E0-arb-off-static": "E0 · No arbitrage",
    "E1-arb-low-static": "E1 · Low capacity",
    "E1-arb-high-static": "E1 · High capacity",
    "E1-arb-max-static": "E1 · Maximum capacity",
    "E3-adaptive-lp-high-arb": "E3 · One-time withdrawal",
    excess_area: "Excess-error area",
    peak_abs_log_error: "Peak absolute log error",
    peak_excess_error: "Peak excess error",
  },
  descriptions: {
    H1_primary: "High capacity reduces cumulative error outside the band relative to no arbitrage. The interval exceeds the prespecified precision target.",
    H1_capacity: "Both policies keep liquidity fixed. A negative difference means less cumulative error outside the band at high capacity.",
    H2_primary: "With high capacity in both policies, withdrawal increases the peak absolute log change in the pool price from tick 0.",
    H3_map_vs_persistence: "The map has lower one-step mean absolute error than persistence on average across the four primary policies and eight held-out cells.",
    H3_map_vs_scalar_ar: "The map has higher one-step mean absolute error than scalar AR(1) across the four primary policies and eight held-out cells.",
    recovery: "Share of paths with two consecutive observations inside the band by tick 20. Each seed appears in nine cells.",
    exploratory: "E3 withdrawal − E1 high capacity. Both paths must recover with at least one tick left. The overall estimate gives equal weight to all nine cells and requires eligibility in every cell.",
  },
  title: "Published comparisons", download: "Download JSON", frozen: "Frozen confirmation", replay: "Exploratory replay",
  primary: "Primary", secondary: "Secondary", aggregate: "Aggregate", conditional: "Conditional",
  mean: "Mean difference", area: "Excess-error area", response: "Peak pool response", mae: "One-step MAE",
  rate: "Recovery by tick 20", ci: "95% bootstrap CI", paired: "Paired seeds", seeds: "Seeds", paths: "Paths",
  eligible: "Eligible pairs", grid: "Depth and shock", depth: "Depth", shock: "Shock", cell: "Cell mean",
  sd: "Std. deviation", magnitude: "Stronger shading indicates a larger absolute value.",
  noInterval: "Select a cell for its standard deviation. The interval is for the overall mean.",
  policies: "Error by policy", policy: "Policy", map: "Map", persistence: "Persistence", ar: "Scalar AR(1)",
  heldout: "Aggregate MAE in ln. The maximum-capacity policy is an extrapolation excluded from the paired estimate.",
  config: "Configuration", manifest: "Run manifest", model: "Model", protocol: "Protocol", capacity: "Capacity",
  scope: "Published synthetic results only. The interactive lab produces separate, illustrative paths.",
};

export const evidenceCopy = {
  en,
  es: {
    modes: { paired: "Contrastes pareados", recovery: "Recuperación", exploratory: "Tras la recuperación" },
    fields: { paired: "Contraste", recovery: "Política", exploratory: "Medida tras la recuperación" },
    labels: {
      H1_primary: "H1 · Capacidad alta − sin arbitraje",
      H1_capacity: "H1 · Capacidad alta − capacidad baja",
      H2_primary: "H2 · Retiro − liquidez fija",
      H3_map_vs_persistence: "H3 · Mapa de dos estados − persistencia",
      H3_map_vs_scalar_ar: "H3 · Mapa de dos estados − AR(1) escalar",
      "E0-arb-off-static": "E0 · Sin arbitraje",
      "E1-arb-low-static": "E1 · Capacidad baja",
      "E1-arb-high-static": "E1 · Capacidad alta",
      "E1-arb-max-static": "E1 · Capacidad máxima",
      "E3-adaptive-lp-high-arb": "E3 · Retiro único",
      excess_area: "Área de error excedente",
      peak_abs_log_error: "Máximo error logarítmico absoluto",
      peak_excess_error: "Máximo error excedente",
    },
    descriptions: {
      H1_primary: "La capacidad alta reduce el error acumulado fuera de la banda frente al caso sin arbitraje. El intervalo supera la amplitud prevista en el objetivo de precisión.",
      H1_capacity: "Ambas políticas mantienen fija la liquidez. Una diferencia negativa indica menor error acumulado fuera de la banda con capacidad alta.",
      H2_primary: "Con capacidad alta en ambas políticas, el retiro aumenta la máxima variación logarítmica absoluta del precio de la piscina respecto al tick 0.",
      H3_map_vs_persistence: "El mapa presenta menor error absoluto medio a un paso que la persistencia en el conjunto de las cuatro políticas principales y ocho celdas reservadas.",
      H3_map_vs_scalar_ar: "El mapa presenta mayor error absoluto medio a un paso que el AR(1) escalar en el conjunto de las cuatro políticas principales y ocho celdas reservadas.",
      recovery: "Proporción de trayectorias con dos observaciones consecutivas dentro de la banda hasta el tick 20. Cada semilla aparece en nueve celdas.",
      exploratory: "E3 con retiro − E1 con capacidad alta. Ambas trayectorias deben recuperarse con al menos un tick restante. La estimación global pondera por igual las nueve celdas y exige elegibilidad en todas.",
    },
    title: "Comparaciones publicadas", download: "Descargar JSON", frozen: "Confirmación congelada", replay: "Repetición exploratoria",
    primary: "Principal", secondary: "Secundario", aggregate: "Agregado", conditional: "Condicional",
    mean: "Diferencia media", area: "Área de error excedente", response: "Respuesta máxima de la piscina", mae: "EAM a un paso",
    rate: "Recuperación al tick 20", ci: "IC bootstrap del 95 %", paired: "Semillas pareadas", seeds: "Semillas", paths: "Trayectorias",
    eligible: "Pares elegibles", grid: "Profundidad y choque", depth: "Profundidad", shock: "Choque", cell: "Media por celda",
    sd: "Desv. estándar", magnitude: "Una mayor intensidad indica un valor absoluto mayor.",
    noInterval: "Seleccione una celda para ver su desviación estándar. El intervalo corresponde a la media global.",
    policies: "Error por política", policy: "Política", map: "Mapa", persistence: "Persistencia", ar: "AR(1) escalar",
    heldout: "EAM agregado en ln. La capacidad máxima es una extrapolación excluida de la estimación pareada.",
    config: "Configuración", manifest: "Manifiesto", model: "Modelo", protocol: "Protocolo", capacity: "Capacidad",
    scope: "Solo se muestran resultados sintéticos publicados. El laboratorio interactivo genera trayectorias ilustrativas por separado.",
  },
} satisfies Record<Locale, typeof en>;

export function describe(view: EvidenceView, locale: Locale) {
  const t = evidenceCopy[locale];
  const status = view.mode === "exploratory" ? t.replay : t.frozen;
  const kind = view.mode === "paired" ? (view.summary.primary ? t.primary : t.secondary)
    : view.mode === "recovery" ? t.aggregate : t.conditional;
  const measure = view.mode === "exploratory" ? t.labels[view.id] : view.mode === "recovery" ? t.rate
    : view.metric === "excess_area" ? t.area : view.metric === "max_response" ? t.response : t.mae;
  const description = t.descriptions[view.mode === "paired" ? view.id : view.mode];
  return { status, kind, measure, description, selection: t.labels[view.id], basis: t.modes[view.mode] };
}
