import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { contentByLocale, type Locale } from "@tesis/content";
import trajectoryCsv from "../../../../../thesis/figures/data/trajectories.csv?raw";
import runManifestJson from "../../../../../thesis/figures/data/manifest.json";
import { researchDataFiles } from "./researchDataFiles";
import { useReducedMotion } from "./useReducedMotion";

const ConfirmationPathReplay = lazy(() => import("./ConfirmationPathReplay"));

type DashboardEntryCopy = {
  entryKicker: string;
  entryTitle: string;
  entryDescription: string;
  entryAction: string;
  localBadge: string;
  syntheticBadge: string;
  caseDisclosure: string;
  caseNote: string;
};

type TrajectoryPoint = {
  condition: string;
  depth_scale: string;
  tick: number;
  mean_abs_excess: number;
  mean_abs_dex_deviation: number;
  runs: number;
};

type RunManifest = {
  source_run_id: string;
  exported_sha256: Record<string, string>;
};

type ChartPoint = Pick<TrajectoryPoint, "tick" | "mean_abs_excess" | "mean_abs_dex_deviation">;

const runManifest = runManifestJson as RunManifest;
const trajectoryHash = runManifest.exported_sha256["trajectories.csv"];

function parseTrajectoryCsv(csv: string): TrajectoryPoint[] {
  const [headerLine, ...lines] = csv.trim().split(/\r?\n/);
  const headers = headerLine.split(",");
  return lines.map((line) => {
    const values = line.split(",");
    const row = Object.fromEntries(headers.map((header, index) => [header, values[index]]));
    return {
      condition: row.condition,
      depth_scale: row.depth_scale,
      tick: Number(row.tick),
      mean_abs_excess: Number(row.mean_abs_excess),
      mean_abs_dex_deviation: Number(row.mean_abs_dex_deviation),
      runs: Number(row.runs),
    };
  }).filter((row) => Number.isInteger(row.tick) && Number.isFinite(row.mean_abs_excess) && Number.isFinite(row.mean_abs_dex_deviation));
}

const trajectoryRows = parseTrajectoryCsv(trajectoryCsv);

const conditions = [
  "E0-arb-off-static",
  "E1-arb-low-static",
  "E1-arb-high-static",
  "E3-adaptive-lp-high-arb",
  "E1-arb-max-static",
] as const;

const copy = {
  en: {
    kicker: (revision: string) => `REPRODUCIBLE EVIDENCE · MANUSCRIPT ${revision}`,
    title: "Replay a confirmed path and inspect its aggregate context.",
    intro: "The case-level replay follows recorded reserves and prices tick by tick. Open the aggregate view to compare the published means across policies and depths.",
    aggregateView: "Explore the aggregate results across all paths",
    condition: "Arbitrage and withdrawal policy",
    depth: "Pool depth κ",
    allDepths: "All depths",
    tick: "Tick",
    previous: "Previous tick",
    play: "Play replay",
    pause: "Pause replay",
    restart: "Restart replay",
    repeat: "Repeat playback",
    reducedMotionNote: "Timed playback is unavailable while reduced motion is enabled. Use the step controls or tick slider to inspect values.",
    next: "Next tick",
    speed: "Playback speed",
    excess: "Mean absolute excess error",
    dexDeviation: "Mean absolute DEX deviation from tick 0",
    excessShort: "Excess error",
    dexShort: "DEX deviation",
    paths: "Paths in aggregate",
    isoTitle: "Isometric · aggregate values",
    lineTitle: "Line · same values",
    sceneDescription: "Isometric bar chart of mean absolute excess error and mean absolute DEX price deviation by tick. Bar heights share a logarithmic-price scale. The selected tick is highlighted.",
    lineDescription: "Line chart of mean absolute excess error and mean absolute DEX price deviation by tick. The selected tick is highlighted.",
    caption: (point: TrajectoryPoint, number: string) => `Tick ${point.tick} of 20. Across ${number} paths, mean absolute excess error is ${format(point.mean_abs_excess, "en")} ln and mean absolute DEX deviation from tick 0 is ${format(point.mean_abs_dex_deviation, "en")} ln.`,
    definition: "Each depth-specific series averages 900 paths: 300 paired seeds across three shocks (−0.05, −0.10, and −0.20 ln). “All depths” combines 2,700 paths. Both measures are log-price quantities; they summarize different deviations.",
    table: "View all 21 tick values",
    limits: "These charts reproduce aggregate values in the frozen confirmation export. They do not recover an individual path, reserve balance, event sequence, or CEX/DEX price pair. The separate browser microworld is a deterministic mechanism illustration, not a reconstruction of these paths.",
    source: "Trajectory CSV",
    manifest: "Run manifest",
    run: "Source run",
    hash: "SHA-256",
    columns: ["Tick", "Mean absolute excess error (ln)", "Mean absolute DEX deviation from tick 0 (ln)", "Paths"],
    labels: {
      "E0-arb-off-static": "E0 · no arbitrage",
      "E1-arb-low-static": "E1 · low capacity (0.5%)",
      "E1-arb-high-static": "E1 · high capacity (3%)",
      "E3-adaptive-lp-high-arb": "E3 · one-time withdrawal + high capacity",
      "E1-arb-max-static": "E1 · maximum capacity (10%)",
    } satisfies Record<(typeof conditions)[number], string>,
  },
  es: {
    kicker: (revision: string) => `EVIDENCIA REPRODUCIBLE · MANUSCRITO ${revision}`,
    title: "Reproduzca una trayectoria confirmatoria y consulte su contexto agregado.",
    intro: "La reproducción por caso sigue las reservas y los precios registrados tick a tick. Abra la vista agregada para comparar las medias publicadas por política y profundidad.",
    aggregateView: "Explorar los resultados agregados de todas las trayectorias",
    condition: "Política de arbitraje y retiro",
    depth: "Profundidad de la piscina κ",
    allDepths: "Todas las profundidades",
    tick: "Tick",
    previous: "Tick anterior",
    play: "Reproducir serie",
    pause: "Pausar serie",
    restart: "Reiniciar reproducción",
    repeat: "Repetir reproducción",
    reducedMotionNote: "La reproducción temporizada está desactivada por la preferencia de movimiento reducido. Use los controles de avance o el deslizador para revisar los valores.",
    next: "Tick siguiente",
    speed: "Velocidad de reproducción",
    excess: "Error excedente absoluto medio",
    dexDeviation: "Desviación absoluta media del DEX desde el tick 0",
    excessShort: "Error excedente",
    dexShort: "Desvío DEX",
    paths: "Trayectorias agregadas",
    isoTitle: "Isométrica · valores agregados",
    lineTitle: "Lineal · mismos valores",
    sceneDescription: "Gráfico isométrico de barras del error excedente absoluto medio y la desviación absoluta media del precio DEX por tick. Las alturas usan la misma escala logarítmica de precio. El tick seleccionado está resaltado.",
    lineDescription: "Gráfico lineal del error excedente absoluto medio y la desviación absoluta media del precio DEX por tick. El tick seleccionado está resaltado.",
    caption: (point: TrajectoryPoint, number: string) => `Tick ${point.tick} de 20. En ${number} trayectorias, el error excedente absoluto medio es ${format(point.mean_abs_excess, "es")} ln y la desviación absoluta media del DEX desde el tick 0 es ${format(point.mean_abs_dex_deviation, "es")} ln.`,
    definition: "Cada serie por profundidad promedia 900 trayectorias: 300 semillas pareadas en tres choques (−0,05, −0,10 y −0,20 ln). “Todas las profundidades” combina 2 700 trayectorias. Ambas medidas son cantidades de log-precio, pero resumen desviaciones distintas.",
    table: "Ver los 21 valores por tick",
    limits: "Estos gráficos reproducen valores agregados de la exportación de confirmación congelada. No reconstruyen una trayectoria individual, las reservas, la secuencia de eventos ni el par de precios CEX/DEX. El micromundo del navegador es una ilustración determinista del mecanismo, no una reconstrucción de estas trayectorias.",
    source: "CSV de trayectorias",
    manifest: "Manifiesto de corrida",
    run: "Corrida de origen",
    hash: "SHA-256",
    columns: ["Tick", "Error excedente absoluto medio (ln)", "Desviación absoluta media del DEX desde el tick 0 (ln)", "Trayectorias"],
    labels: {
      "E0-arb-off-static": "E0 · sin arbitraje",
      "E1-arb-low-static": "E1 · capacidad baja (0,5 %)",
      "E1-arb-high-static": "E1 · capacidad alta (3 %)",
      "E3-adaptive-lp-high-arb": "E3 · retiro único + capacidad alta",
      "E1-arb-max-static": "E1 · capacidad máxima (10 %)",
    } satisfies Record<(typeof conditions)[number], string>,
  },
} satisfies Record<Locale, {
  kicker: (revision: string) => string;
  title: string;
  intro: string;
  aggregateView: string;
  condition: string;
  depth: string;
  allDepths: string;
  tick: string;
  previous: string;
  play: string;
  pause: string;
  restart: string;
  repeat: string;
  reducedMotionNote: string;
  next: string;
  speed: string;
  excess: string;
  dexDeviation: string;
  excessShort: string;
  dexShort: string;
  paths: string;
  isoTitle: string;
  lineTitle: string;
  sceneDescription: string;
  lineDescription: string;
  caption: (point: TrajectoryPoint, number: string) => string;
  definition: string;
  table: string;
  limits: string;
  source: string;
  manifest: string;
  run: string;
  hash: string;
  columns: string[];
  labels: Record<(typeof conditions)[number], string>;
}>;

function format(value: number, locale: Locale, digits = 4) {
  return new Intl.NumberFormat(locale === "es" ? "es-CO" : "en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

function xAt(index: number, count: number, left: number, right: number) {
  return left + index / Math.max(1, count - 1) * (right - left);
}

function prismPoints(x: number, base: number, width: number, height: number, depth: number) {
  return {
    front: `${x},${base - height} ${x + width},${base - height} ${x + width},${base} ${x},${base}`,
    side: `${x + width},${base - height} ${x + width + depth},${base - height - depth} ${x + width + depth},${base - depth} ${x + width},${base}`,
    top: `${x},${base - height} ${x + depth},${base - height - depth} ${x + width + depth},${base - height - depth} ${x + width},${base - height}`,
  };
}

export function IsometricEvidenceScene({ points, tick, labels }: { points: ChartPoint[]; tick: number; labels: { title: string; excess: string; dexDeviation: string; tick: string; description: string } }) {
  const width = 860;
  const left = 62;
  const right = 818;
  const sharedMax = Math.max(0.001, ...points.flatMap((point) => [point.mean_abs_excess, point.mean_abs_dex_deviation])) * 1.08;
  const valueHeight = 46;
  const lanes = [
    { key: "mean_abs_excess" as const, label: labels.excess, base: 128, face: "excess" },
    { key: "mean_abs_dex_deviation" as const, label: labels.dexDeviation, base: 232, face: "dex" },
  ];
  const selectedX = xAt(tick, points.length, left, right);

  return <figure className="evidence-replay-figure evidence-replay-isometric" tabIndex={0} aria-label={labels.title}>
    <figcaption><strong>{labels.title}</strong><span className="sr-only">{labels.description}</span></figcaption>
    <svg viewBox={`0 0 ${width} 284`} role="img" aria-label={labels.description}>
      {lanes.map((lane) => <g key={lane.key}>
        <text className="replay-lane-label" x="20" y={lane.base - 55}>{lane.label}</text>
        <polygon className="replay-floor" points={`${left - 12},${lane.base} ${right + 18},${lane.base} ${right + 30},${lane.base - 12} ${left},${lane.base - 12}`} />
        {[0, 0.5, 1].map((fraction) => {
          const y = lane.base - fraction * valueHeight;
          return <line key={fraction} className="replay-gridline" x1={left - 10} x2={right + 22} y1={y} y2={y - 12} />;
        })}
        {points.map((point, index) => {
          const x = xAt(index, points.length, left, right);
          const value = point[lane.key];
          const bar = prismPoints(x - 5, lane.base - 1, 10, value / sharedMax * valueHeight, 5);
          return <g key={point.tick} className={`replay-prism replay-prism-${lane.face}${point.tick === tick ? " is-selected" : ""}`}>
            <polygon className="replay-prism-side" points={bar.side} />
            <polygon className="replay-prism-top" points={bar.top} />
            <polygon className="replay-prism-front" points={bar.front} />
          </g>;
        })}
      </g>)}
      <line className="replay-selected-tick" x1={selectedX} x2={selectedX} y1="43" y2="239" />
      {[0, 5, 10, 15, 20].map((value) => <text key={value} className="replay-axis-label" x={xAt(value, 21, left, right)} y="271" textAnchor="middle">{labels.tick} {value}</text>)}
    </svg>
  </figure>;
}

function LineEvidenceChart({ points, tick, locale, labels }: { points: ChartPoint[]; tick: number; locale: Locale; labels: { title: string; excess: string; dexDeviation: string; tick: string; description: string } }) {
  const width = 860;
  const height = 284;
  const left = 58;
  const right = 830;
  const top = 28;
  const bottom = 238;
  const max = Math.max(0.001, ...points.flatMap((point) => [point.mean_abs_excess, point.mean_abs_dex_deviation])) * 1.08;
  const x = (index: number) => xAt(index, points.length, left, right);
  const y = (value: number) => bottom - value / max * (bottom - top);
  const pathFor = (field: "mean_abs_excess" | "mean_abs_dex_deviation") => points.map((point, index) => `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y(point[field]).toFixed(1)}`).join(" ");

  return <figure className="evidence-replay-figure evidence-replay-line" tabIndex={0} aria-label={labels.title}>
    <figcaption><strong>{labels.title}</strong><span className="sr-only">{labels.description}</span></figcaption>
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={labels.description}>
      {[0, 0.5, 1].map((fraction) => {
        const yy = bottom - fraction * (bottom - top);
        return <g key={fraction}><line className="replay-gridline-flat" x1={left} x2={right} y1={yy} y2={yy} /><text className="replay-axis-label" x={left - 8} y={yy + 4} textAnchor="end">{format(max * fraction, locale, 3)}</text></g>;
      })}
      <line className="replay-selected-tick" x1={x(tick)} x2={x(tick)} y1={top} y2={bottom} />
      <path className="replay-line-excess" d={pathFor("mean_abs_excess")} />
      <path className="replay-line-dex" d={pathFor("mean_abs_dex_deviation")} />
      {[0, 5, 10, 15, 20].map((value) => <text key={value} className="replay-axis-label" x={x(value)} y="271" textAnchor="middle">{labels.tick} {value}</text>)}
      <circle className="replay-point-excess" cx={x(tick)} cy={y(points[tick]?.mean_abs_excess ?? 0)} r="5" />
      <circle className="replay-point-dex" cx={x(tick)} cy={y(points[tick]?.mean_abs_dex_deviation ?? 0)} r="5" />
    </svg>
  </figure>;
}

export default function EvidenceReplay({ locale, dashboardCopy, onOpenDashboard }: { locale: Locale; dashboardCopy: DashboardEntryCopy; onOpenDashboard: () => void }) {
  const t = copy[locale];
  const [caseReplayOpen, setCaseReplayOpen] = useState(false);
  const [condition, setCondition] = useState<(typeof conditions)[number]>("E3-adaptive-lp-high-arb");
  const [depth, setDepth] = useState("0.5");
  const [tick, setTick] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [repeat, setRepeat] = useState(true);
  const reducedMotion = useReducedMotion();
  const numberFormat = useMemo(() => new Intl.NumberFormat(locale === "es" ? "es-CO" : "en-US"), [locale]);
  const depthPoints = useMemo(() => {
    const rows = trajectoryRows
      .filter((row) => row.condition === condition && row.depth_scale === depth)
      .sort((a, b) => a.tick - b.tick);
    return rows;
  }, [condition, depth]);
  const point = depthPoints[tick];

  useEffect(() => {
    if (!playing || reducedMotion) return;
    if (tick >= 20) {
      if (repeat) setTick(0);
      else setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setTick((current) => Math.min(20, current + 1)), 1000 / speed);
    return () => window.clearTimeout(timer);
  }, [playing, reducedMotion, repeat, speed, tick]);

  useEffect(() => {
    if (reducedMotion) setPlaying(false);
  }, [reducedMotion]);

  useEffect(() => {
    const pauseWhenHidden = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, []);

  const updateCondition = (value: (typeof conditions)[number]) => {
    setCondition(value);
    setTick(0);
    setPlaying(false);
  };
  const updateDepth = (value: string) => {
    setDepth(value);
    setTick(0);
    setPlaying(false);
  };
  const step = (delta: -1 | 1) => {
    setPlaying(false);
    setTick((current) => Math.min(20, Math.max(0, current + delta)));
  };
  const togglePlayback = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (!repeat && tick >= 20) setTick(0);
    setPlaying(!reducedMotion);
  };

  if (!point || depthPoints.length !== 21) return null;

  return <section className="evidence-replay" aria-labelledby="evidence-replay-title">
    <header className="evidence-replay-heading">
      <div><p className="eyebrow">{t.kicker(contentByLocale[locale].thesis.manuscriptRevision)}</p><h3 id="evidence-replay-title">{t.title}</h3><p>{t.intro}</p></div>
      <span className="evidence-replay-version">{runManifest.source_run_id}</span>
    </header>

    <article className="evidence-dashboard-card" aria-labelledby="evidence-dashboard-title">
      <div className="evidence-dashboard-copy">
        <p className="eyebrow">{dashboardCopy.entryKicker}</p>
        <h4 id="evidence-dashboard-title">{dashboardCopy.entryTitle}</h4>
        <p>{dashboardCopy.entryDescription}</p>
        <div className="evidence-dashboard-badges"><span>{dashboardCopy.localBadge}</span><span>{dashboardCopy.syntheticBadge}</span></div>
      </div>
      <a className="evidence-dashboard-link" href="#simulator" onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onOpenDashboard();
      }}><span>{dashboardCopy.entryAction}</span><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h13m-5-6 6 6-6 6" /></svg></a>
    </article>

    <details className="evidence-replay-case" onToggle={(event) => setCaseReplayOpen(event.currentTarget.open)}>
      <summary>{dashboardCopy.caseDisclosure}</summary>
      {caseReplayOpen && <div className="evidence-replay-case-content"><p>{dashboardCopy.caseNote}</p><Suspense fallback={<p className="evidence-replay-case-loading" role="status" aria-live="polite">{dashboardCopy.caseNote}</p>}><ConfirmationPathReplay locale={locale} /></Suspense></div>}
    </details>

    <details className="evidence-replay-aggregate">
      <summary>{t.aggregateView}</summary>
    <div className="evidence-replay-filters">
      <label><span>{t.condition}</span><select value={condition} onChange={(event) => updateCondition(event.target.value as (typeof conditions)[number])}>
        {conditions.map((item) => <option key={item} value={item}>{t.labels[item]}</option>)}
      </select></label>
      <label><span>{t.depth}</span><select value={depth} onChange={(event) => updateDepth(event.target.value)}>
        <option value="0.5">κ = 0.5</option><option value="1">κ = 1</option><option value="2">κ = 2</option><option value="all">{t.allDepths}</option>
      </select></label>
    </div>

    <div className="evidence-replay-legend" aria-hidden="true">
      <span><i className="replay-key replay-key-excess" />{t.excess}</span>
      <span><i className="replay-key replay-key-dex" />{t.dexDeviation}</span>
    </div>

    <div className="evidence-replay-views">
      <IsometricEvidenceScene points={depthPoints} tick={tick} labels={{ title: t.isoTitle, excess: t.excessShort, dexDeviation: t.dexShort, tick: t.tick, description: t.sceneDescription }} />
      <LineEvidenceChart points={depthPoints} tick={tick} locale={locale} labels={{ title: t.lineTitle, excess: t.excess, dexDeviation: t.dexDeviation, tick: t.tick, description: t.lineDescription }} />
    </div>

    <div className="evidence-replay-transport">
      <div className="evidence-replay-buttons" role="group" aria-label={t.title}>
        <button type="button" onClick={() => step(-1)} disabled={tick === 0} aria-label={t.previous} title={t.previous}>←</button>
        <button type="button" className="evidence-replay-toggle" onClick={togglePlayback} aria-pressed={playing} aria-label={playing ? t.pause : t.play} aria-describedby={reducedMotion ? "evidence-replay-reduced-motion-note" : undefined} disabled={reducedMotion}>{playing ? t.pause : t.play}</button>
        <button type="button" onClick={() => step(1)} disabled={tick === 20} aria-label={t.next} title={t.next}>→</button>
        <button type="button" onClick={() => { setPlaying(false); setTick(0); }} aria-label={t.restart} title={t.restart}>↺</button>
        <button type="button" className="evidence-replay-repeat" onClick={() => setRepeat((current) => !current)} aria-pressed={repeat} aria-label={t.repeat} title={t.repeat}>↻</button>
      </div>
      <label className="evidence-replay-speed"><span>{t.speed}</span><select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option></select></label>
      <label className="evidence-replay-slider"><span>{t.tick} {tick} / 20</span><input type="range" min="0" max="20" step="1" value={tick} aria-label={t.tick} aria-valuetext={`${t.tick} ${tick} / 20`} onChange={(event) => { setPlaying(false); setTick(Number(event.target.value)); }} /></label>
    </div>

    {reducedMotion && <p className="confirmation-path-reduced-motion-note" id="evidence-replay-reduced-motion-note" role="note">{t.reducedMotionNote}</p>}

    <p className="evidence-replay-caption" role="status" aria-live="polite" aria-atomic="true">{t.caption(point, numberFormat.format(point.runs))}</p>

    <dl className="evidence-replay-metrics">
      <div><dt>{t.excess}</dt><dd>{format(point.mean_abs_excess, locale)} <small>ln</small></dd></div>
      <div><dt>{t.dexDeviation}</dt><dd>{format(point.mean_abs_dex_deviation, locale)} <small>ln</small></dd></div>
      <div><dt>{t.paths}</dt><dd>{numberFormat.format(point.runs)}</dd></div>
    </dl>

    <details className="evidence-replay-table-disclosure">
      <summary>{t.table}</summary>
      <div className="evidence-replay-table-wrap"><table>
        <thead><tr>{t.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{depthPoints.map((row) => <tr key={row.tick} aria-current={row.tick === tick ? "step" : undefined}>
          <th scope="row">{row.tick}</th><td>{format(row.mean_abs_excess, locale)}</td><td>{format(row.mean_abs_dex_deviation, locale)}</td><td>{numberFormat.format(row.runs)}</td>
        </tr>)}</tbody>
      </table></div>
    </details>

    <footer className="evidence-replay-footer">
      <p>{t.definition}</p>
      <p>{t.limits}</p>
      <div className="evidence-replay-source-links">
        <a href={researchDataFiles.trajectorySummaries.url} target="_blank" rel="noreferrer">{t.source} ↗</a>
        <a href={researchDataFiles.mainRunManifest.url} target="_blank" rel="noreferrer">{t.manifest} ↗</a>
      </div>
      <p className="evidence-replay-hash"><span>{t.run}: {runManifest.source_run_id}</span><span>{t.hash}: <code>{trajectoryHash}</code></span></p>
    </footer>
    </details>
  </section>;
}
