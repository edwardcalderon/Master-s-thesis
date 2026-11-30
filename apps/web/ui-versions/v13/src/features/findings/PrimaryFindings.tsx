import { useMemo, useState, type CSSProperties } from "react";
import type { Locale } from "@tesis/content";
import idealCsv from "../../../../../thesis/figures/data/h1_ideal_vs_simulated.csv?raw";
import recoveryCsv from "../../../../../thesis/figures/data/recovery_by_cell.csv?raw";

type Row = Record<string, string>;
type IdealRow = Row & {
  condition: string;
  capacity_fraction: string;
  shock_log_return: string;
  ideal_first_entry_ticks: string;
  depth_scale: string;
  simulated_sustained_return_by_ideal_tick: string;
  simulated_sustained_return_by_ideal_tick_wilson95_low: string;
  simulated_sustained_return_by_ideal_tick_wilson95_high: string;
  simulated_sustained_return_by_tick_20: string;
  runs: string;
};
type RecoveryRow = Row & {
  condition: string;
  depth_scale: string;
  shock_log_return: string;
  recovery_rate: string;
  runs: string;
};

function parseCsv(text: string): Row[] {
  const rows = text.trim().split(/\r?\n/).map((line) => {
    const fields: string[] = [];
    let field = "";
    let quoted = false;
    for (let index = 0; index < line.length; index += 1) {
      const char = line[index];
      if (char === '"' && line[index + 1] === '"' && quoted) { field += '"'; index += 1; }
      else if (char === '"') quoted = !quoted;
      else if (char === "," && !quoted) { fields.push(field); field = ""; }
      else field += char;
    }
    fields.push(field);
    return fields;
  });
  const [header, ...values] = rows;
  return values.filter((row) => row.length === header.length).map((row) => Object.fromEntries(header.map((key, index) => [key, row[index]])));
}

const idealRows = parseCsv(idealCsv) as IdealRow[];
const recoveryRows = parseCsv(recoveryCsv) as RecoveryRow[];

const copy = {
  en: {
    f1: "F1 · Proposition 1 · analytical benchmark vs simulation",
    f1Title: "The ideal correction deadline as an analytical bound.",
    f1Intro: "With high capacity c = 0.03 and a −0.20 ln CEX shock, the isolated-pool benchmark gives four ideal correction ticks. The simulated sustained-return rate by that deadline varies with depth; all three cells reach 100% by tick 20.",
    depth: "Depth κ",
    deadline: "By ideal tick",
    end: "By tick 20",
    interval: "95% Wilson interval",
    noData: "The source data for this figure are unavailable.",
    f2: "F2 · Main confirmation grid · Monte Carlo",
    f2Title: "Recovery rates vary by capacity in the selected shock condition.",
    f2Intro: "Share of 300 paths with a sustained return by tick 20 after a −0.20 ln shock. Depth alone does not produce a monotone pattern in the low-capacity cells.",
    rowDepth: "Depth κ",
    f2Note: "Selected shock slice from the 13,500-path main grid; each cell contains 300 paths. This is a simulator result, not a market estimate.",
    f3: "F3 · Proposition 2 · path-wise condition",
    f3Title: "Sufficient conditions for persistence after return to the band.",
    f3Intro: "The controls vary the realized non-arbitrage displacement Δ and the correction available before the next state is recorded, δ. The resulting comparison illustrates the claims established by the proposition.",
    displacement: "Adverse displacement Δ (ln)",
    correction: "Available correction δ (ln)",
    ratio: "R = Δ / δ",
    sufficient: "Sufficient condition met: if the previous end-of-tick state was in band and the assumptions hold, the next recorded state remains in band.",
    noGuarantee: "The sufficient condition is not met. That removes the guarantee; it does not by itself imply a departure.",
    forced: "Forced-exit bound met: if the previous end-of-tick state was in band and the realized displacement satisfies this threshold, the post-arbitrage state is outside the band.",
    forcedThreshold: "Forced-exit threshold Δ > δ + 2γ",
    assumptions: "Assumptions: fixed CEX after the return; all non-arbitrage actions occur before arbitrage; no arbitrage delay or binding inventory limit; state recorded after arbitrage. The figure is an algebraic illustration, not a simulated result.",
    source: "Source CSV"
  },
  es: {
    f1: "F1 · Proposición 1 · referente analítico frente a simulación",
    f1Title: "El plazo ideal de corrección como límite analítico.",
    f1Intro: "Con capacidad alta c = 0,03 y un choque CEX de −0,20 ln, el referente de piscina aislada requiere cuatro ticks ideales de corrección. La tasa simulada de retorno sostenido antes de ese plazo varía con la profundidad; las tres celdas alcanzan el 100 % antes del tick 20.",
    depth: "Profundidad κ",
    deadline: "Antes del tick ideal",
    end: "Antes del tick 20",
    interval: "Intervalo Wilson del 95 %",
    noData: "Los datos de origen de esta figura no están disponibles.",
    f2: "F2 · Grilla principal de confirmación · Monte Carlo",
    f2Title: "Las tasas de recuperación varían según la capacidad en la condición de choque seleccionada.",
    f2Intro: "Proporción de 300 trayectorias con retorno sostenido antes del tick 20 tras un choque de −0,20 ln. La profundidad por sí sola no genera un patrón monótono en las celdas de capacidad baja.",
    rowDepth: "Profundidad κ",
    f2Note: "Muestra del choque elegido dentro de la grilla principal de 13 500 trayectorias; cada celda contiene 300. Es un resultado del simulador, no una estimación de mercado.",
    f3: "F3 · Proposición 2 · condición por trayectoria",
    f3Title: "Condiciones suficientes para la persistencia tras el retorno a la banda.",
    f3Intro: "Los controles permiten variar el desplazamiento no arbitral realizado Δ y la corrección disponible antes de registrar el siguiente estado, δ. La comparación resultante ilustra los alcances de la proposición.",
    displacement: "Desplazamiento adverso Δ (ln)",
    correction: "Corrección disponible δ (ln)",
    ratio: "R = Δ / δ",
    sufficient: "Se cumple la condición suficiente: si el estado al cierre del tick anterior estaba en banda y se mantienen los supuestos, el siguiente estado registrado permanece en banda.",
    noGuarantee: "No se cumple la condición suficiente. Esto elimina la garantía; por sí solo no implica una salida.",
    forced: "Se cumple el límite de salida forzada: si el estado al cierre del tick anterior estaba en banda y el desplazamiento realizado supera este umbral, el estado posterior al arbitraje queda fuera de banda.",
    forcedThreshold: "Umbral de salida forzada Δ > δ + 2γ",
    assumptions: "Supuestos: CEX fijo después del retorno; todas las acciones no arbitrales preceden al arbitraje; sin demora de arbitraje ni límite vinculante de inventario; estado registrado después del arbitraje. La figura ilustra el álgebra; no es un resultado simulado.",
    source: "CSV de origen"
  }
} satisfies Record<Locale, Record<string, string>>;

const conditionLabels: Record<Locale, Record<string, string>> = {
  en: { "E0-arb-off-static": "Off · 0", "E1-arb-low-static": "Low · 0.005", "E1-arb-high-static": "High · 0.03" },
  es: { "E0-arb-off-static": "Desactivado · 0", "E1-arb-low-static": "Baja · 0,005", "E1-arb-high-static": "Alta · 0,03" }
};

const capacities = ["E0-arb-off-static", "E1-arb-low-static", "E1-arb-high-static"];

function format(value: number, locale: Locale, digits = 1) {
  return new Intl.NumberFormat(locale === "es" ? "es-ES" : "en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

function percentage(value: number, locale: Locale) { return `${format(value * 100, locale, 1)}%`; }

export default function PrimaryFindings({ locale }: { locale: Locale }) {
  const words = copy[locale];
  const [displacement, setDisplacement] = useState(0.04);
  const [correction, setCorrection] = useState(0.06);
  const ideal = useMemo(() => idealRows.filter((row) => row.condition === "E1-arb-high-static" && Number(row.shock_log_return) === -0.2).sort((a, b) => Number(a.depth_scale) - Number(b.depth_scale)), []);
  const depths = [0.5, 1, 2];
  const recovery = useMemo(() => recoveryRows.filter((row) => Number(row.shock_log_return) === -0.2 && capacities.includes(row.condition)), []);
  const gamma = 0.003;
  const ratio = displacement / correction;
  const forcedThreshold = correction + 2 * gamma;
  const state = displacement <= correction ? "sufficient" : displacement > forcedThreshold ? "forced" : "noGuarantee";
  const ghRoot = "https://github.com/edwardcalderon/Master-s-thesis/blob/main/";

  return <div className="primary-findings">
    <article className="finding-panel" aria-labelledby="finding-f1-title">
      <div className="finding-heading"><div><p className="eyebrow">{words.f1}</p><h3 id="finding-f1-title">{words.f1Title}</h3><p>{words.f1Intro}</p></div><span className="finding-evidence-tag">n = 300 / cell</span></div>
      {ideal.length ? <div className="finding-deadline-rows" role="list" aria-label={words.f1}>
        {ideal.map((row) => {
          const rate = Number(row.simulated_sustained_return_by_ideal_tick);
          const low = Number(row.simulated_sustained_return_by_ideal_tick_wilson95_low);
          const high = Number(row.simulated_sustained_return_by_ideal_tick_wilson95_high);
          return <div className="finding-deadline-row" role="listitem" key={row.depth_scale}>
            <strong className="finding-depth">{words.depth} {format(Number(row.depth_scale), locale, 1)}</strong>
            <div className="finding-rate-track" role="img" aria-label={`${words.deadline}: ${percentage(rate, locale)}; ${words.interval}: ${percentage(low, locale)}–${percentage(high, locale)}`}>
              <i style={{ width: `${Math.min(100, Math.max(0, rate * 100))}%` }} />
            </div>
            <strong className="finding-rate-value">{percentage(rate, locale)}</strong>
            <span className="finding-interval">{percentage(low, locale)}–{percentage(high, locale)}</span>
            <span className="finding-end-rate">{words.end}: <strong>{percentage(Number(row.simulated_sustained_return_by_tick_20), locale)}</strong></span>
          </div>;
        })}
      </div> : <p>{words.noData}</p>}
      <div className="finding-foot"><span>{words.deadline}: {ideal[0]?.ideal_first_entry_ticks ?? "—"} ticks</span><a href={`${ghRoot}thesis/figures/data/h1_ideal_vs_simulated.csv`} target="_blank" rel="noreferrer">{words.source} ↗</a></div>
    </article>

    <article className="finding-panel" aria-labelledby="finding-f2-title">
      <div className="finding-heading"><div><p className="eyebrow">{words.f2}</p><h3 id="finding-f2-title">{words.f2Title}</h3><p>{words.f2Intro}</p></div><span className="finding-evidence-tag">−0.20 ln shock</span></div>
      <div className="finding-heatmap-wrap">
        <table className="finding-heatmap">
          <thead><tr><th scope="col">{words.rowDepth}</th>{capacities.map((condition) => <th scope="col" key={condition}>{conditionLabels[locale][condition]}</th>)}</tr></thead>
          <tbody>{depths.map((depth) => <tr key={depth}>
            <th scope="row">κ = {format(depth, locale, 1)}</th>
            {capacities.map((condition) => {
              const row = recovery.find((item) => item.condition === condition && Number(item.depth_scale) === depth);
              const value = row ? Number(row.recovery_rate) : 0;
              return <td key={condition}>
                <span className="finding-heat-cell" style={{ "--cell-intensity": value } as CSSProperties}>{row ? percentage(value, locale) : "—"}</span>
              </td>;
            })}
          </tr>)}</tbody>
        </table>
      </div>
      <div className="finding-foot"><span>{words.f2Note}</span><a href={`${ghRoot}thesis/figures/data/recovery_by_cell.csv`} target="_blank" rel="noreferrer">{words.source} ↗</a></div>
    </article>

    <article className="finding-panel" aria-labelledby="finding-f3-title">
      <div className="finding-heading"><div><p className="eyebrow">{words.f3}</p><h3 id="finding-f3-title">{words.f3Title}</h3><p>{words.f3Intro}</p></div><span className="finding-evidence-tag">γ = {format(gamma, locale, 3)} ln</span></div>
      <div className="finding-proposition-grid">
        <div className="finding-sliders">
          <label className="finding-range"><span>{words.displacement}<strong>{format(displacement, locale, 3)}</strong></span><input type="range" min="0" max="0.12" step="0.001" value={displacement} onChange={(event) => setDisplacement(Number(event.target.value))} /></label>
          <label className="finding-range"><span>{words.correction}<strong>{format(correction, locale, 3)}</strong></span><input type="range" min="0.005" max="0.12" step="0.001" value={correction} onChange={(event) => setCorrection(Number(event.target.value))} /></label>
          <div className="finding-ratio-readout"><span>{words.ratio}</span><strong>{format(ratio, locale, 2)}</strong><small>{words.forcedThreshold}: {format(forcedThreshold, locale, 3)} ln</small></div>
        </div>
        <div className={`finding-status is-${state}`} aria-live="polite">
          <span className="mono">{state === "sufficient" ? "R ≤ 1" : state === "forced" ? "Δ > δ + 2γ" : "R > 1"}</span>
          <p>{words[state]}</p>
        </div>
      </div>
      <p className="finding-assumptions">{words.assumptions}</p>
    </article>
  </div>;
}
