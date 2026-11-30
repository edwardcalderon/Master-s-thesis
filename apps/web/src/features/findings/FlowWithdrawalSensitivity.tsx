import { useMemo, useState } from "react";
import type { Locale } from "@tesis/content";
import summaryCsv from "../../../../../thesis/figures/data/flow_withdrawal_sensitivity/factor_marginal_descriptives.csv?raw";

type Row = {
  contrast_family: string;
  contrast: string;
  outcome: string;
  matched_contexts: string;
  mean_context_difference: string;
  minimum_context_difference: string;
  maximum_context_difference: string;
};

const contrasts = [
  "withdraw_0.01_minus_static",
  "withdraw_0.02_minus_static",
  "withdraw_0.04_minus_static",
  "p0.35_minus_p0.7",
  "p1.0_minus_p0.7",
] as const;
const outcomes = [
  "peak_absolute_log_error",
  "integrated_absolute_excess_error",
  "sustained_return_rate",
  "five_tick_followup_coverage",
  "unconditional_five_tick_departure_rate",
] as const;
type Contrast = (typeof contrasts)[number];
type Outcome = (typeof outcomes)[number];

function parseCsv(text: string): Row[] {
  const [headerLine, ...lines] = text.trim().split(/\r?\n/);
  const headers = headerLine.split(",");
  return lines.map((line) => {
    const values = line.split(",");
    return Object.fromEntries(headers.map((key, index) => [key, values[index] ?? ""])) as Row;
  });
}

const rows = parseCsv(summaryCsv);

const copy = {
  en: {
    kicker: "Robustness · manuscript 0.8.9",
    title: "Flow and withdrawal effects depend on context.",
    intro: "Select a matched comparison and outcome. The dot is the equal-context mean; the line spans the cell-level range.",
    contrast: "Matched comparison",
    outcome: "Outcome",
    contexts: "Matched contexts",
    mean: "Mean difference",
    range: "Context range",
    notInterval: "The range is not a confidence interval. Cell-specific seed intervals and denominators are in the data package.",
    limitation: "Fee-free synthetic simulator; not a market estimate or operating recommendation.",
    source: "Data and protocol",
    zero: "No change",
    labels: {
      "withdraw_0.01_minus_static": "Withdrawal trigger 0.01 − static",
      "withdraw_0.02_minus_static": "Withdrawal trigger 0.02 − static",
      "withdraw_0.04_minus_static": "Withdrawal trigger 0.04 − static",
      "p0.35_minus_p0.7": "Noise activity 0.35 − 0.70",
      "p1.0_minus_p0.7": "Noise activity 1.00 − 0.70",
      peak_absolute_log_error: "Peak absolute log error (ln)",
      integrated_absolute_excess_error: "Integrated excess error (ln·tick)",
      sustained_return_rate: "Sustained return (percentage points)",
      five_tick_followup_coverage: "Five-tick coverage (percentage points)",
      unconditional_five_tick_departure_rate: "Assigned-path departure (percentage points)",
    },
  },
  es: {
    kicker: "Robustez · manuscrito 0.8.9",
    title: "El efecto del flujo y del retiro depende del contexto.",
    intro: "Selecciona una comparación pareada y un resultado. El punto es la media con igual ponderación por contexto; la línea muestra el rango entre celdas.",
    contrast: "Comparación pareada",
    outcome: "Resultado",
    contexts: "Contextos pareados",
    mean: "Diferencia media",
    range: "Rango entre contextos",
    notInterval: "El rango no es un intervalo de confianza. El paquete de datos contiene los intervalos por semilla y los denominadores de cada celda.",
    limitation: "Simulador sintético sin comisiones; no es una estimación de mercado ni una recomendación operativa.",
    source: "Datos y protocolo",
    zero: "Sin cambio",
    labels: {
      "withdraw_0.01_minus_static": "Disparador de retiro 0.01 − estático",
      "withdraw_0.02_minus_static": "Disparador de retiro 0.02 − estático",
      "withdraw_0.04_minus_static": "Disparador de retiro 0.04 − estático",
      "p0.35_minus_p0.7": "Actividad del ruido 0.35 − 0.70",
      "p1.0_minus_p0.7": "Actividad del ruido 1.00 − 0.70",
      peak_absolute_log_error: "Error logarítmico absoluto máximo (ln)",
      integrated_absolute_excess_error: "Error integrado de exceso (ln·tick)",
      sustained_return_rate: "Retorno sostenido (puntos porcentuales)",
      five_tick_followup_coverage: "Cobertura a cinco ticks (puntos porcentuales)",
      unconditional_five_tick_departure_rate: "Salida por trayectoria asignada (puntos porcentuales)",
    },
  },
} satisfies Record<Locale, {
  kicker: string;
  title: string;
  intro: string;
  contrast: string;
  outcome: string;
  contexts: string;
  mean: string;
  range: string;
  notInterval: string;
  limitation: string;
  source: string;
  zero: string;
  labels: Record<Contrast | Outcome, string>;
}>;

function fmt(value: number, locale: Locale) {
  if (Math.abs(value) < 0.00005) value = 0;
  return new Intl.NumberFormat(locale === "es" ? "es-CO" : "en-US", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 4,
    signDisplay: "always",
  }).format(value);
}

function valueInDisplayUnits(value: number, outcome: Outcome) {
  return outcome.endsWith("_rate") || outcome.endsWith("_coverage") ? value * 100 : value;
}

export default function FlowWithdrawalSensitivity({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [contrast, setContrast] = useState<Contrast>(contrasts[0]);
  const [outcome, setOutcome] = useState<Outcome>(outcomes[1]);
  const selected = rows.find((row) => row.contrast === contrast && row.outcome === outcome);
  const plot = useMemo(() => {
    const data = rows.filter((row) => row.outcome === outcome);
    const extent = Math.max(0.001, ...data.flatMap((row) => [
      Math.abs(valueInDisplayUnits(Number(row.minimum_context_difference), outcome)),
      Math.abs(valueInDisplayUnits(Number(row.maximum_context_difference), outcome)),
    ]));
    const x = (value: number) => 24 + ((value + extent) / (2 * extent)) * 712;
    return { extent, x };
  }, [outcome]);

  const mean = selected ? valueInDisplayUnits(Number(selected.mean_context_difference), outcome) : 0;
  const low = selected ? valueInDisplayUnits(Number(selected.minimum_context_difference), outcome) : 0;
  const high = selected ? valueInDisplayUnits(Number(selected.maximum_context_difference), outcome) : 0;
  const zero = plot.x(0);
  const href = "https://github.com/edwardcalderon/Master-s-thesis/tree/main/thesis/figures/data/flow_withdrawal_sensitivity";

  return <article className="finding-panel flow-sensitivity-panel" aria-labelledby="flow-sensitivity-title">
    <div className="finding-heading">
      <div>
        <p className="eyebrow">{t.kicker}</p>
        <h3 id="flow-sensitivity-title">{t.title}</h3>
        <p>{t.intro}</p>
      </div>
      <span className="finding-evidence-tag">432 cells · 300 confirmation seeds</span>
    </div>
    <div className="flow-sensitivity-controls">
      <label><span>{t.contrast}</span><select value={contrast} onChange={(event) => setContrast(event.target.value as Contrast)}>
        {contrasts.map((key) => <option key={key} value={key}>{t.labels[key]}</option>)}
      </select></label>
      <label><span>{t.outcome}</span><select value={outcome} onChange={(event) => setOutcome(event.target.value as Outcome)}>
        {outcomes.map((key) => <option key={key} value={key}>{t.labels[key]}</option>)}
      </select></label>
    </div>
    {selected ? <>
      <div className="flow-sensitivity-readout">
        <div><span>{t.mean}</span><strong>{fmt(mean, locale)}</strong></div>
        <div><span>{t.range}</span><strong>{fmt(low, locale)} to {fmt(high, locale)}</strong></div>
        <div><span>{t.contexts}</span><strong>{selected.matched_contexts}</strong></div>
      </div>
      <div className="flow-sensitivity-plot">
        <svg viewBox="0 0 760 76" role="img" aria-label={`${t.labels[contrast]}; ${t.labels[outcome]}; ${t.mean} ${fmt(mean, locale)}, ${t.range} ${fmt(low, locale)} to ${fmt(high, locale)}.`}>
          <line x1="24" x2="736" y1="38" y2="38" className="flow-sensitivity-axis" />
          <line x1={zero} x2={zero} y1="12" y2="61" className="flow-sensitivity-zero" />
          <line x1={plot.x(low)} x2={plot.x(high)} y1="38" y2="38" className="flow-sensitivity-range" />
          <circle cx={plot.x(mean)} cy="38" r="7" className="flow-sensitivity-mean" />
          <text x="24" y="72" textAnchor="start">{fmt(-plot.extent, locale)}</text>
          <text x={zero} y="72" textAnchor="middle">{t.zero}</text>
          <text x="736" y="72" textAnchor="end">{fmt(plot.extent, locale)}</text>
        </svg>
      </div>
    </> : <p>{t.zero}</p>}
    <footer className="flow-sensitivity-foot">
      <p>{t.notInterval} {t.limitation}</p>
      <a href={href} target="_blank" rel="noreferrer">{t.source} ↗</a>
    </footer>
  </article>;
}
