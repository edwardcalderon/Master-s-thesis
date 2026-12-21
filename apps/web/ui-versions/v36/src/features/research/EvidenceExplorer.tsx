import { useState } from "react";
import type { Locale } from "@tesis/content";
import { evidenceView, options, type Cell, type EvidenceView, type Mode } from "./evidenceData";
import { describe, evidenceCopy } from "./evidenceCopy";
import "./evidenceExplorer.css";

function format(locale: Locale, value: number, digits = 4, percent = false) {
  const tiny = !percent && value !== 0 && Math.abs(value) < 10 ** -digits;
  return value.toLocaleString(locale === "es" ? "es-CO" : "en-US", {
    style: percent ? "percent" : "decimal",
    notation: tiny ? "scientific" : "standard",
    minimumFractionDigits: tiny || percent ? 0 : digits,
    maximumFractionDigits: tiny ? 2 : digits,
  }).replace(/-/g, "−");
}

function coverage(n: number, total: number, locale: Locale) {
  return `${n}/${total} (${format(locale, n / total, 1, true)})`;
}

function interval(locale: Locale, result: { ci95_low: number; ci95_high: number }, digits: number) {
  return `[${format(locale, result.ci95_low, digits)}${locale === "en" ? ", " : " … "}${format(locale, result.ci95_high, digits)}]`;
}

const icons = {
  paired: "M3 7h18m-3-3 3 3-3 3M21 17H3m3-3-3 3 3 3",
  recovery: "M4 19V9m6 10V4m6 15v-7m5 7H2",
  exploratory: "M2 12h5l3-8 4 16 3-8h5",
  download: "M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3",
  external: "M7 17 18 6M7 6h11v11",
  down: "m6 9 6 6 6-6",
};
function Glyph({ name }: { name: keyof typeof icons }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>;
}

function Summary({ view, locale }: { view: EvidenceView; locale: Locale }) {
  const t = evidenceCopy[locale];
  const { measure, description } = describe(view, locale);
  const digits = view.metric === "mae" ? 7 : view.unit === "ln" || view.mode === "exploratory" ? 6 : 4;
  return <div className="ev-summary" aria-live="polite" aria-atomic="true">
    <h3>{measure}{view.mode !== "recovery" && <span>{t.mean}</span>}</h3>
    {view.mode === "recovery" ? <>
      <div className="ev-number">{format(locale, view.summary.recovery_rate, 2, true)}</div>
      <dl>
        <div><dt>{t.paths}</dt><dd>{format(locale, view.summary.runs, 0)}</dd></div>
        <div><dt>{t.seeds}</dt><dd>{view.run.seed_count}</dd></div>
        <div><dt>{t.capacity}</dt><dd>{format(locale, view.policy.capacity, 1, true)}</dd></div>
      </dl>
    </> : <>
      <div className="ev-number">{format(locale, view.summary.mean_delta, digits)} <small>{view.unit}</small></div>
      <dl>
        <div><dt>{t.ci}</dt><dd>{interval(locale, view.summary, digits)}</dd></div>
        {view.mode === "exploratory"
          ? <div><dt>{t.eligible}</dt><dd>{coverage(view.summary.seed_count, view.run.seed_count, locale)}</dd></div>
          : <div><dt>{t.paired}</dt><dd>{view.summary.seed_count}</dd></div>}
      </dl>
    </>}
    <p>{description}</p>
  </div>;
}

function CellGrid({ view, locale, selected, onSelect }: {
  view: Extract<EvidenceView, { cells: Cell[] }>; locale: Locale; selected: Cell; onSelect: (cell: Cell) => void;
}) {
  const t = evidenceCopy[locale];
  const isRate = view.mode === "recovery";
  const maximum = isRate ? 1 : Math.max(...view.cells.map(cell => Math.abs(cell.value)));
  const shockLabel = (shock: number) => format(locale, shock, 2);
  const depthLabel = (depth: number) => format(locale, depth, 1) + "×";
  const unit = isRate ? "%" : view.unit;
  return <div className="ev-grid">
    <h3>{t.grid} <span>{isRate ? t.rate : t.cell + " Δ"} · {unit}</span></h3>
    <table aria-label={t.grid}>
      <thead>
        <tr><th scope="col" rowSpan={2}>{t.depth}</th><th scope="colgroup" colSpan={3}>{t.shock} · ln</th></tr>
        <tr>{view.run.shock_log_returns.map(shock => <th scope="col" key={shock}>{shockLabel(shock)}</th>)}</tr>
      </thead>
      <tbody>{view.run.depth_scales.map(depth => <tr key={depth}>
        <th scope="row">{depthLabel(depth)}</th>
        {view.run.shock_log_returns.map(shock => {
          const cell = view.cells.find(item => item.depth === depth && item.shock === shock)!;
          const strength = Math.abs(cell.value) / (maximum || 1);
          const value = format(locale, cell.value, isRate ? 1 : 4, isRate);
          return <td key={shock}>
            <button type="button" aria-pressed={selected === cell}
              aria-label={`${t.depth} ${depthLabel(depth)}, ${t.shock} ${shockLabel(shock)} ln, ${value} ${isRate ? "" : unit}`}
              style={{ background: `color-mix(in srgb, var(--accent) ${strength > .62 ? 83 + 17 * strength : 6 + 72 * strength}%, var(--panel))` }}
              className={strength > .62 ? "ev-strong" : undefined}
              onClick={() => onSelect(cell)}>{value}</button>
          </td>;
        })}
      </tr>)}</tbody>
    </table>
    <div className="ev-detail" aria-live="polite" aria-atomic="true">
      <strong>{depthLabel(selected.depth)} / {shockLabel(selected.shock)} ln</strong>
      {isRate ? <span>{t.paths} <b>{selected.denominator}</b></span> : <>
        <span>Δ <b>{format(locale, selected.value, 6)}</b></span>
        {selected.conditional ? <>
          <span>{t.ci} <b>{interval(locale, selected.conditional, 6)}</b></span>
          <span>{t.eligible} <b>{coverage(selected.conditional.seed_count, selected.denominator, locale)}</b></span>
        </> : <>
          <span>{t.sd} <b>{format(locale, selected.sd_delta!, 6)}</b></span>
          <span>{t.paired} <b>{selected.denominator}</b></span>
        </>}
      </>}
    </div>
    <p>{t.magnitude} {view.mode === "paired" && t.noInterval}</p>
  </div>;
}

function PolicyTable({ view, locale }: { view: Extract<EvidenceView, { by_policy: unknown }>; locale: Locale }) {
  const t = evidenceCopy[locale];
  return <div className="ev-policy">
    <h3>{t.policies} <span>{t.mae} · ln</span></h3>
    <table aria-label={t.policies}>
      <thead><tr><th scope="col">{t.policy}</th><th scope="col">{t.map}</th>
        <th scope="col">{view.comparison.second === "mae_persistence" ? t.persistence : t.ar}</th></tr></thead>
      <tbody>{view.by_policy.map(row => <tr key={row.condition}>
        <th scope="row">{t.labels[row.condition]}{row.region === "extrapolation" && " *"}</th>
        <td>{format(locale, row.mae_map, 6)}</td><td>{format(locale, row.baseline_mae, 6)}</td>
      </tr>)}</tbody>
    </table>
    <p>* {t.heldout}</p>
  </div>;
}

export default function EvidenceExplorer({ locale }: { locale: Locale }) {
  const t = evidenceCopy[locale];
  const [mode, setMode] = useState<Mode>("paired");
  const [indices, setIndices] = useState({ paired: 0, recovery: 0, exploratory: 0 });
  const [position, setPosition] = useState({ depth: 0.5, shock: -0.05 });
  const view = evidenceView(mode, indices[mode]);
  const { run } = view;
  const selected = "cells" in view ? view.cells.find(cell => cell.depth === position.depth && cell.shock === position.shock) : undefined;
  const labels = describe(view, locale);

  function download() {
    const record = {
      ...view, selected_cell: selected, locale, labels, scope: t.scope,
      denominator_unit: view.mode === "recovery" ? "paths" : "paired_seeds",
      shock_unit: "ln", depth_unit: "scale",
    };
    const blob = new Blob([JSON.stringify(record, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${run.run_id}-${view.id}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return <article className="ev" aria-label={t.title}>
    <div className="ev-toolbar">
      <div role="group" aria-label={t.title}>
        {(Object.keys(options) as Mode[]).map(key => <button key={key} type="button" aria-pressed={mode === key}
          onClick={() => setMode(key)}><Glyph name={key} />{t.modes[key]}</button>)}
      </div>
      <button type="button" className="button button-primary" onClick={download}><Glyph name="download" />{t.download}</button>
    </div>
    <div className="ev-body">
      <div className="ev-main">
        <div className="ev-status mono"><Glyph name={mode === "exploratory" ? "exploratory" : "lock"} />
          {labels.status} · {labels.kind}
        </div>
        <label className="ev-choice">
          <span aria-hidden="true">{labels.selection}</span><Glyph name="down" />
          <select aria-label={t.fields[mode]} value={indices[mode]}
            onChange={event => setIndices({ ...indices, [mode]: Number(event.target.value) })}>
            {options[mode].map((id, index) => <option key={id} value={index}>{t.labels[id]}</option>)}
          </select>
        </label>
        <Summary view={view} locale={locale} />
      </div>
      {"by_policy" in view ? <PolicyTable view={view} locale={locale} /> : selected &&
        <CellGrid view={view} locale={locale} selected={selected} onSelect={({ depth, shock }) => setPosition({ depth, shock })} />}
    </div>
    <footer>
      <div><strong>{run.run_id}</strong> · {t.seeds} {run.seed_start}–{run.seed_start + run.seed_count - 1}</div>
      <div className="ev-links">
        {view.sources.map(file => <a href={file.url} key={file.url} target="_blank" rel="noreferrer">{file.filename}<Glyph name="external" /></a>)}
        {run.configuration.map((file, index) => <a href={file.url} key={file.url} target="_blank" rel="noreferrer" title={file.filename}>
          {index === 0 ? t.config : file.filename === "abm_config.json" ? t.model : t.protocol}<Glyph name="external" /></a>)}
        <a href={run.manifest.url} target="_blank" rel="noreferrer">{t.manifest}<Glyph name="external" /></a>
      </div>
    </footer>
  </article>;
}
