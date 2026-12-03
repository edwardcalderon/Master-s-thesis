import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@tesis/content";
import fixtureJson from "../../../../../thesis/figures/data/web_replay/representative_confirmation_path.json";
import replayManifestJson from "../../../../../thesis/figures/data/web_replay/manifest.json";
import { microworldCopy } from "../microworld/copy";
import WorldCanvas from "../microworld/WorldCanvas";
import type { Capacity, WorldEvent, WorldSettings, WorldState } from "../microworld/types";
import { researchDataFiles } from "./researchDataFiles";
import { useReducedMotion } from "./useReducedMotion";

type PathRecord = {
  tick: number;
  event: string;
  cex_price: number;
  cex_log_return: number;
  dex_price: number;
  reserve_x: number;
  reserve_y: number;
  log_error: number;
  excess_error: number;
  noise_order_side: string | null;
  noise_order_input: number | null;
  trend_order_side: string | null;
  trend_order_input: number | null;
  panic_order_fired: boolean;
  lp_withdrawal_applied: boolean;
  arbitrage_event: string;
  arbitrage_candidate_side: string | null;
  arbitrage_available_input_capacity: number | null;
  arbitrage_order_input_used: number | null;
};

type Landmark = { event_landmark: string; tick: number };
type Fixture = {
  experiment: string;
  model_version: string;
  stage: string;
  scenario: {
    scenario_id: string;
    seed: number;
    adaptive_lp?: boolean;
    lp_policy?: string;
    noise_activity_probability?: number;
    depth_scale: number;
    capacity_fraction: number;
    shock_log_return: number;
    lp_trigger?: number | string | null;
    panic_enabled: boolean;
  };
  measurement: {
    horizon_ticks: number;
    no_arbitrage_band_log: number;
    recovery_confirm_tick: number | null;
    five_tick_followup_eligible?: boolean;
    unconditional_five_tick_departure?: boolean;
    unconditional_later_departure?: boolean;
    post_recovery_followup_ticks?: number;
    lp_withdrawal_tick: number | "";
  };
  path_summary: Record<string, number | string | boolean>;
  event_landmarks: Landmark[];
  records: PathRecord[];
  case_id?: string;
};
type ReplayManifest = { fixture_sha256: string; primary_run_id: string; repeat_run_id: string };
type PairedBundle = { comparison_id: string; comparison: { seed: number; selection_note?: string; selection_notes?: Record<string, string> }; cases: Fixture[] };
type Story = "single" | "h1" | "h2";
type PairedStory = Exclude<Story, "single">;
type LoadedPairedStory = { bundle: PairedBundle; manifest: ReplayManifest };
type PairedDepth = 0.5 | 1;

const singleFixture = fixtureJson as Fixture;
const manifest = replayManifestJson as ReplayManifest;

const copy = {
  en: {
    kicker: "CASE-LEVEL CONFIRMATION REPLAY",
    confirmationStage: "CONFIRMATION",
    synthetic: "SYNTHETIC",
    title: "One confirmed path, reproduced tick by tick.",
    intro: "The 3D scene, signed-error chart, caption, and state table follow the same frozen confirmation trajectory. Select a tick or jump to a recorded event.",
    storyLabel: "Replay example",
    singleStory: "Event-rich case",
    h1Story: "H1 · capacity",
    h2Story: "Paired H2 comparison",
    h1Title: "One capacity comparison, replayed tick by tick.",
    pairedTitle: "A matched pair, replayed tick by tick.",
    h1Intro: "A fixed confirmation seed compares low and high arbitrage capacity under the same shock and noise schedule. The full H1 estimate comes from the paired factorial results.",
    h1Note: "This pair follows a fixed seed and cell rule; it was not selected for its outcomes. It illustrates event ordering and is not an estimate or causal result.",
    loadingPaired: "Loading the matched confirmation paths…",
    failedPaired: "The paired replay data could not be loaded.",
    retryPaired: "Retry loading paths",
    pairedIntro: "Two confirmation paths use the same seed and matched conditions. The selected pair contrasts static liquidity with a 1% error trigger that prescribes a one-time 45% reserve withdrawal.",
    pairedNote: "This pair was selected after inspecting frozen outcomes to illustrate the event sequence. It is one teaching example, not an estimate or a causal result; use the factorial evidence for H2 conclusions.",
    pairedDepthNote: "At depth 1.0, both selected paths have the same maximum error and neither departs again within five ticks. The aggregate H2 maximum-response contrast is zero at this depth. This post-outcome-selected pair illustrates one case; it does not estimate the average effect.",
    staticPolicy: "Static liquidity",
    withdrawalPolicy: "1% trigger · 45% reserve withdrawal",
    depthLabel: "Pool depth",
    shallowDepth: "0.5 · shallow",
    standardDepth: "1.0 · standard",
    lowCapacity: "Low capacity · 0.5%",
    highCapacity: "High capacity · 3%",
    choosePath: "Select the path shown in the scene",
    recoveryTick: "Sustained return",
    withdrawalTick: "Withdrawal tick",
    laterDeparture: "Departure within five ticks",
    laterDepartureH1: "Later departure after return",
    maximumError: "Maximum absolute error",
    yes: "Yes",
    no: "No",
    integratedExcess: "Integrated absolute excess error",
    pairedChart: "Signed error in the matched paths",
    singleChart: "Signed log tracking error by tick",
    scene: "Pool state after the selected tick",
    chart: "Signed log tracking error by tick",
    formula: "e = ln(pᴰ / pᶜ)",
    errorBand: "Tolerance band ±0.003 ln",
    tick: "Tick",
    previous: "Previous tick",
    play: "Play replay",
    pause: "Pause replay",
    repeat: "Repeat playback",
    reducedMotionNote: "Timed playback is unavailable while reduced motion is enabled. Use the step controls or tick slider to inspect states.",
    next: "Next tick",
    restart: "Restart replay",
    speed: "Playback speed",
    shock: "CEX shock",
    withdrawalEvent: "Liquidity withdrawal",
    maximumAbsoluteError: "Maximum absolute error",
    withdrawalTrigger: "Withdrawal trigger",
    lpPolicy: "Liquidity-provider rule",
    recovery: "Sustained return",
    departure: "First later departure",
    cex: "CEX reference pᶜ",
    dex: "Pool price pᴰ = y/x",
    error: "Signed error e (ln)",
    reserves: "Active pool reserves",
    reserveX: "X reserve",
    reserveY: "Y reserve",
    noTrade: "No stochastic order or arbitrage order was executed at this tick.",
    initial: "Initial state. The CEX reference and pool price coincide before the shock.",
    shockCaption: (value: string) => `The exogenous CEX reference changes by ${value} ln at the start of this tick.`,
    noiseCaption: (side: string, value: string) => `Noise order (${side}); realized input ${value}.`,
    trendCaption: (side: string, value: string) => `Trend order (${side}); realized input ${value}.`,
    panicCaption: (value: string) => `The panic rule submits a sell-X order; realized input ${value}.`,
    withdrawalCaption: "The liquidity provider withdraws 45% of both reserves once; the pool price ratio is unchanged by the proportional withdrawal.",
    arbitrageCaption: (side: string, used: string, available: string) => `Bounded arbitrage (${side}) uses ${used} input from ${available} available at this state.`,
    returnCaption: "Two consecutive recorded errors meet the ±0.003 ln tolerance; this is the path's sustained-return tick.",
    departureCaption: "The error leaves the tolerance band within the five-tick follow-up after the recorded return.",
    laterDepartureCaption: "The error leaves the tolerance band after the recorded return during the remaining path.",
    inBand: "Within band",
    outOfBand: "Outside band",
    state: "Recorded events and current state",
    event: "Event",
    noEvent: "No state-changing order",
    sceneNote: "This shared 3D scene uses the recorded reserves and CEX reference at each tick. It is a single selected synthetic case, not an average path or a market observation.",
    table: "Inspect all 21 recorded states",
    columns: ["Tick", "CEX", "Pool", "Error (ln)", "Reserve X", "Reserve Y", "Recorded event"],
    eventName: (value: string) => value.split("+").map((event) => ({
      initial: "initial state",
      "cex-shock": "CEX reference shock",
      "noise-buy-x": "noise order buys X",
      "noise-sell-x": "noise order sells X",
      "trend-follow-buy-x": "trend order buys X",
      "trend-follow-sell-x": "trend order sells X",
      "trend-panic-sell-x": "panic order sells X",
      "adaptive-lp-proportional-withdrawal": "one-time liquidity withdrawal",
      "arbitrage-buy-x": "arbitrage buys X",
      "arbitrage-sell-x": "arbitrage sells X",
      "no-trade": "no trade",
    } as Record<string, string>)[event] ?? event).join(" · "),
    protocol: "Experiment protocol",
    model: "Model version",
    seed: "Confirmation seed",
    source: "Accepted event export",
    acceptedSummary: "Accepted factorial path summaries",
    fixture: "Replay fixture",
    provenance: "Fixture provenance and checks",
    milestones: "Recorded event landmarks",
    hash: "Fixture SHA-256",
    limits: "This case was selected from the frozen confirmation outputs for event coverage after inspecting those outputs. It is shown for navigation and mechanism interpretation; it is not statistically representative and supports no standalone estimate. Aggregate results remain in the separate view.",
  },
  es: {
    kicker: "REPRODUCCIÓN DE UNA TRAYECTORIA DE CONFIRMACIÓN",
    confirmationStage: "ETAPA DE CONFIRMACIÓN",
    synthetic: "SINTÉTICO",
    title: "Una trayectoria confirmatoria, reproducida tick a tick.",
    intro: "La escena 3D, el gráfico del error con signo, el pie explicativo y la tabla siguen la misma trayectoria de confirmación congelada. Elija un tick o salte a un evento registrado.",
    storyLabel: "Reproducción",
    singleStory: "Caso con varios eventos",
    h1Story: "H1 · capacidad",
    h2Story: "Comparación H2 pareada",
    h1Title: "Una comparación de capacidad, reproducida tick a tick.",
    pairedTitle: "Un par emparejado, reproducido tick a tick.",
    h1Intro: "Una semilla confirmatoria fija compara capacidad de arbitraje baja y alta bajo el mismo choque y calendario de ruido. La estimación completa de H1 proviene de los resultados factoriales pareados.",
    h1Note: "Este par sigue una regla fija de semilla y celda; no se seleccionó por sus resultados. Ilustra el orden de los eventos y no es una estimación ni un resultado causal.",
    loadingPaired: "Cargando las trayectorias confirmatorias emparejadas…",
    failedPaired: "No se pudieron cargar los datos de reproducción pareada.",
    retryPaired: "Reintentar la carga",
    pairedIntro: "Dos trayectorias confirmatorias usan la misma semilla y condiciones emparejadas. El par compara liquidez estática con un umbral de error del 1 % que activa un retiro único del 45 % de las reservas.",
    pairedNote: "Este par se seleccionó tras inspeccionar los resultados congelados para ilustrar la secuencia de eventos. Es un ejemplo didáctico, no una estimación ni un resultado causal; las conclusiones H2 se basan en la evidencia factorial.",
    pairedDepthNote: "A profundidad 1, ambas trayectorias seleccionadas tienen el mismo error máximo y ninguna vuelve a salir de la banda en los cinco ticks siguientes. El contraste agregado H2 del error máximo es cero en esta profundidad. Este par seleccionado tras inspeccionar los resultados ilustra un caso; no estima el efecto promedio.",
    staticPolicy: "Liquidez estática",
    withdrawalPolicy: "Umbral 1 % · retiro del 45 %",
    depthLabel: "Profundidad de la piscina",
    shallowDepth: "0,5 · somera",
    standardDepth: "1,0 · estándar",
    lowCapacity: "Capacidad baja · 0,5 %",
    highCapacity: "Capacidad alta · 3 %",
    choosePath: "Seleccione la trayectoria de la escena",
    recoveryTick: "Retorno sostenido",
    withdrawalTick: "Tick del retiro",
    laterDeparture: "Salida en cinco ticks",
    laterDepartureH1: "Salida posterior al retorno",
    maximumError: "Error absoluto máximo",
    yes: "Sí",
    no: "No",
    integratedExcess: "Error absoluto excedente integrado",
    pairedChart: "Error con signo en las trayectorias emparejadas",
    singleChart: "Error logarítmico con signo por tick",
    scene: "Estado de la piscina después del tick seleccionado",
    chart: "Error logarítmico con signo por tick",
    formula: "e = ln(pᴰ / pᶜ)",
    errorBand: "Banda de tolerancia ±0,003 ln",
    tick: "Tick",
    previous: "Tick anterior",
    play: "Reproducir trayectoria",
    pause: "Pausar reproducción",
    repeat: "Repetir reproducción",
    reducedMotionNote: "La reproducción temporizada está desactivada por la preferencia de movimiento reducido. Use los controles de avance o el deslizador para revisar los estados.",
    next: "Tick siguiente",
    restart: "Reiniciar trayectoria",
    speed: "Velocidad de reproducción",
    shock: "Choque CEX",
    withdrawalEvent: "Retiro de liquidez",
    maximumAbsoluteError: "Error absoluto máximo",
    withdrawalTrigger: "Umbral de retiro",
    lpPolicy: "Regla del proveedor de liquidez",
    recovery: "Retorno sostenido",
    departure: "Primera salida posterior",
    cex: "Referencia CEX pᶜ",
    dex: "Precio de la piscina pᴰ = y/x",
    error: "Error con signo e (ln)",
    reserves: "Reservas activas de la piscina",
    reserveX: "Reserva X",
    reserveY: "Reserva Y",
    noTrade: "En este tick no se ejecutó una orden estocástica ni de arbitraje.",
    initial: "Estado inicial. Antes del choque, la referencia CEX y el precio de la piscina coinciden.",
    shockCaption: (value: string) => `Al inicio de este tick, la referencia CEX exógena cambia ${value} ln.`,
    noiseCaption: (side: string, value: string) => `Orden de ruido (${side}); entrada realizada ${value}.`,
    trendCaption: (side: string, value: string) => `Orden de tendencia (${side}); entrada realizada ${value}.`,
    panicCaption: (value: string) => `La regla de pánico envía una orden de venta de X; entrada realizada ${value}.`,
    withdrawalCaption: "El proveedor retira una vez el 45 % de ambas reservas; el retiro proporcional no cambia su razón de precios.",
    arbitrageCaption: (side: string, used: string, available: string) => `El arbitraje acotado (${side}) usa ${used} de entrada, de ${available} disponibles en este estado.`,
    returnCaption: "Dos errores registrados consecutivos cumplen la tolerancia ±0,003 ln; este es el tick de retorno sostenido de la trayectoria.",
    departureCaption: "El error sale de la banda de tolerancia durante los cinco ticks posteriores al retorno registrado.",
    laterDepartureCaption: "El error sale de la banda después del retorno registrado, durante el resto de la trayectoria.",
    inBand: "Dentro de banda",
    outOfBand: "Fuera de banda",
    state: "Eventos registrados y estado actual",
    event: "Evento",
    noEvent: "Sin orden que cambie el estado",
    sceneNote: "Esta escena 3D compartida usa las reservas registradas y la referencia CEX de cada tick. Es un caso sintético seleccionado, no una trayectoria promedio ni una observación de mercado.",
    table: "Consultar los 21 estados registrados",
    columns: ["Tick", "CEX", "Piscina", "Error (ln)", "Reserva X", "Reserva Y", "Evento registrado"],
    eventName: (value: string) => value.split("+").map((event) => ({
      initial: "estado inicial",
      "cex-shock": "choque de referencia CEX",
      "noise-buy-x": "orden de ruido compra X",
      "noise-sell-x": "orden de ruido vende X",
      "trend-follow-buy-x": "orden de tendencia compra X",
      "trend-follow-sell-x": "orden de tendencia vende X",
      "trend-panic-sell-x": "orden de pánico vende X",
      "adaptive-lp-proportional-withdrawal": "retiro único de liquidez",
      "arbitrage-buy-x": "arbitraje compra X",
      "arbitrage-sell-x": "arbitraje vende X",
      "no-trade": "sin operaciones",
    } as Record<string, string>)[event] ?? event).join(" · "),
    protocol: "Protocolo del experimento",
    model: "Versión del modelo",
    seed: "Semilla de confirmación",
    source: "Exportación aceptada de eventos",
    acceptedSummary: "Resúmenes factoriales aceptados por trayectoria",
    fixture: "Datos de reproducción",
    provenance: "Procedencia y verificaciones",
    milestones: "Hitos de eventos registrados",
    hash: "SHA-256 de los datos",
    limits: "Este caso se seleccionó de las salidas congeladas de confirmación por la cobertura de eventos, después de inspeccionarlas. Se muestra para recorrer la secuencia e interpretar el mecanismo; no es estadísticamente representativo ni sustenta por sí solo una estimación. Los resultados agregados permanecen en la vista separada.",
  },
};

function format(value: number, locale: Locale, digits = 4) {
  return new Intl.NumberFormat(locale === "es" ? "es-CO" : "en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

function amount(value: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "es" ? "es-CO" : "en-US", { maximumFractionDigits: 2 }).format(value);
}

function sideLabel(value: string | null, locale: Locale) {
  if (locale === "es") return value === "buy-x" ? "compra X" : value === "sell-x" ? "venta de X" : value ?? "";
  return value === "buy-x" ? "buy X" : value === "sell-x" ? "sell X" : value ?? "";
}

function worldEventAt(row: PathRecord, recoveryTick: number | null): WorldEvent[] {
  const events: WorldEvent[] = [];
  if (row.cex_log_return !== 0) events.push("shock");
  if ((row.noise_order_input ?? 0) > 0) events.push("noise");
  if ((row.trend_order_input ?? 0) > 0) events.push("trend");
  if (row.panic_order_fired) events.push("panic");
  if (row.lp_withdrawal_applied) events.push("withdrawal");
  if ((row.arbitrage_order_input_used ?? 0) > 0) events.push("arbitrage");
  if (recoveryTick !== null && row.tick === recoveryTick) events.push("return");
  return events;
}

function worldStateAt(fixture: Fixture, index: number): WorldState {
  const records = fixture.records;
  const band = fixture.measurement.no_arbitrage_band_log;
  const row = records[index];
  const previous = records[Math.max(0, index - 1)];
  const history = records.slice(0, index + 1).map((record) => ({
    tick: record.tick,
    error: record.log_error,
    outsideBand: Math.abs(record.log_error) > band,
  }));
  let inBandRun = 0;
  for (let cursor = history.length - 1; cursor >= 0 && !history[cursor].outsideBand; cursor -= 1) inBandRun += 1;
  const recoveryTick = fixture.measurement.recovery_confirm_tick;
  const recentEvents = worldEventAt(row, recoveryTick);
  const withdrawalRecord = records.slice(0, index + 1).find((record) => record.lp_withdrawal_applied);
  const departures = recoveryTick === null ? 0 : records.slice(recoveryTick + 1, index + 1)
    .filter((record) => Math.abs(record.log_error) > band).length;
  const propositionState: WorldState["propositionState"] = row.tick === 0
    ? "idle"
    : row.tick === 1 ? "shock" : Math.abs(row.log_error) <= band ? "guaranteed" : "no-guarantee";
  return {
    initialReserveX: records[0].reserve_x,
    reserveX: row.reserve_x,
    reserveY: row.reserve_y,
    cexPrice: row.cex_price,
    tick: row.tick,
    error: row.log_error,
    previousPoolPrice: previous.dex_price,
    panicUsed: records.slice(0, index + 1).some((record) => record.panic_order_fired),
    withdrawn: Boolean(withdrawalRecord),
    withdrawalTick: withdrawalRecord?.tick ?? 0,
    inBandRun,
    recovered: recoveryTick !== null && row.tick >= recoveryTick,
    wasInBand: Math.abs(row.log_error) <= band,
    departures,
    ratio: 0,
    delta: 0,
    correctionLimit: 0,
    propositionState,
    lastEvent: recentEvents.at(-1) ?? "waiting",
    lastShockLogReturn: row.cex_log_return,
    shockTick: 1,
    nextShockTick: fixture.measurement.horizon_ticks + 1,
    forceShock: false,
    forcedShockLogReturn: null,
    randomState: 0,
    history,
    recentEvents,
  };
}

function eventCaption(fixture: Fixture, row: PathRecord, locale: Locale) {
  const records = fixture.records;
  const t = copy[locale];
  const parts: string[] = [];
  if (row.tick === 0) parts.push(t.initial);
  if (row.cex_log_return !== 0) parts.push(t.shockCaption(format(row.cex_log_return, locale)));
  if ((row.noise_order_input ?? 0) > 0) {
    parts.push(t.noiseCaption(sideLabel(row.noise_order_side, locale), amount(row.noise_order_input!, locale)));
  }
  if ((row.trend_order_input ?? 0) > 0) {
    const input = amount(row.trend_order_input!, locale);
    if (row.panic_order_fired) parts.push(t.panicCaption(input));
    else parts.push(t.trendCaption(sideLabel(row.trend_order_side, locale), input));
  }
  if (row.lp_withdrawal_applied) parts.push(t.withdrawalCaption);
  if ((row.arbitrage_order_input_used ?? 0) > 0) {
    parts.push(t.arbitrageCaption(
      sideLabel(row.arbitrage_candidate_side, locale),
      amount(row.arbitrage_order_input_used!, locale),
      amount(row.arbitrage_available_input_capacity ?? 0, locale),
    ));
  }
  const recoveryTick = fixture.measurement.recovery_confirm_tick;
  if (recoveryTick !== null && row.tick === recoveryTick) parts.push(t.returnCaption);
  const laterDeparture = fixture.event_landmarks.find((item) => item.event_landmark === "first_five_tick_departure" || item.event_landmark === "first_later_departure");
  if (row.tick === laterDeparture?.tick) parts.push(laterDeparture.event_landmark === "first_later_departure" ? t.laterDepartureCaption : t.departureCaption);
  if (parts.length === 0) parts.push(t.noTrade);
  return parts.join(" ");
}

function ErrorPathChart({
  fixtures,
  activeCaseId,
  tick,
  locale,
  onTick,
}: {
  fixtures: Fixture[];
  activeCaseId: string;
  tick: number;
  locale: Locale;
  onTick: (tick: number) => void;
}) {
  const width = 860;
  const height = 286;
  const left = 65;
  const right = 830;
  const top = 26;
  const bottom = 232;
  const activeFixture = fixtures.find((item) => item.case_id === activeCaseId) ?? fixtures[0];
  const records = activeFixture.records;
  const band = activeFixture.measurement.no_arbitrage_band_log;
  const horizon = activeFixture.measurement.horizon_ticks;
  const maxAbs = Math.max(0.02, ...fixtures.flatMap((item) => item.records.map((record) => Math.abs(record.log_error)))) * 1.08;
  const xAt = (index: number) => left + index / horizon * (right - left);
  const yAt = (error: number) => bottom - (error + maxAbs) / (2 * maxAbs) * (bottom - top);
  const pathFor = (fixture: Fixture) => fixture.records.map((row, index) => `${index === 0 ? "M" : "L"}${xAt(index).toFixed(1)},${yAt(row.log_error).toFixed(1)}`).join(" ");
  const landmarks = activeFixture.event_landmarks;
  const tickRow = records[tick];
  const selectedX = xAt(tick);
  const bandTop = yAt(band);
  const bandBottom = yAt(-band);
  const t = copy[locale];
  const seriesName = (fixture: Fixture) => fixture.case_id?.startsWith("depth_")
    ? fixture.scenario.lp_policy === "static" ? t.staticPolicy : t.withdrawalPolicy
    : fixture.case_id === "low_capacity" ? t.lowCapacity : t.highCapacity;
  const seriesClass = (fixture: Fixture) => fixture.case_id?.startsWith("depth_")
    ? fixture.scenario.lp_policy === "static" ? "static" : "withdrawal"
    : fixture.case_id ?? "single";
  const chartLabel = fixtures.length > 1 ? t.pairedChart : t.singleChart;
  return <figure className="evidence-path-chart-figure">
    <figcaption><span><strong>{chartLabel}</strong><small>{t.formula}</small></span><span className="evidence-path-band-label">{t.errorBand}</span></figcaption>
    <div className="evidence-path-chart-scroll" tabIndex={0} aria-label={chartLabel}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={chartLabel}>
        <rect className="evidence-path-band" x={left} y={bandTop} width={right - left} height={bandBottom - bandTop} />
        {[-maxAbs, 0, maxAbs].map((value) => <g key={value}>
          <line className={value === 0 ? "evidence-path-zero" : "evidence-path-grid"} x1={left} x2={right} y1={yAt(value)} y2={yAt(value)} />
          <text className="replay-axis-label" x={left - 9} y={yAt(value) + 4} textAnchor="end">{format(value, locale, 3)}</text>
        </g>)}
        <line className="evidence-path-band-edge" x1={left} x2={right} y1={bandTop} y2={bandTop} />
        <line className="evidence-path-band-edge" x1={left} x2={right} y1={bandBottom} y2={bandBottom} />
        <line className="replay-selected-tick" x1={selectedX} x2={selectedX} y1={top} y2={bottom} />
        {fixtures.map((fixture) => <path key={fixture.case_id ?? "single"} className={`evidence-path-line ${fixture.case_id === activeCaseId || (activeCaseId === "single" && !fixture.case_id) ? "is-active" : ""} is-${seriesClass(fixture)}`} d={pathFor(fixture)} />)}
        {landmarks.map((landmark, index) => {
          const row = records[landmark.tick];
          const offset = landmarks.filter((item) => item.tick === landmark.tick).length > 1 ? (index % 2 ? 4 : -4) : 0;
          return <circle key={`${landmark.event_landmark}-${index}`} className={`evidence-path-landmark is-${landmark.event_landmark.replaceAll("_", "-")}`} cx={xAt(landmark.tick)} cy={yAt(row.log_error) + offset} r="4" />;
        })}
        <circle className="evidence-path-current" cx={selectedX} cy={yAt(tickRow.log_error)} r="6" />
        {[0, 5, 10, 15, 20].map((value) => <text key={value} className="replay-axis-label" x={xAt(value)} y="266" textAnchor="middle">{t.tick} {value}</text>)}
      </svg>
    </div>
    {fixtures.length > 1 && <ul className="evidence-path-series-legend" aria-label={chartLabel}>
      {fixtures.map((fixture) => <li key={fixture.case_id} className={`is-${seriesClass(fixture)}`}>{seriesName(fixture)}</li>)}
    </ul>}
    <ol className="evidence-path-landmarks" aria-label={t.milestones}>
      {landmarks.map((landmark, index) => {
        const label = landmark.event_landmark === "post_shock" ? t.shock
          : landmark.event_landmark === "lp_withdrawal" ? t.withdrawalEvent
            : landmark.event_landmark === "confirmed_sustained_return" ? t.recovery : t.departure;
        return <li key={`${landmark.event_landmark}-${index}`}>
          <button type="button" className={`is-${landmark.event_landmark.replaceAll("_", "-")}`} aria-current={landmark.tick === tick ? "step" : undefined} onClick={() => onTick(landmark.tick)}>
            <span>{label}</span><strong>{t.tick} {landmark.tick}</strong>
          </button>
        </li>;
      })}
    </ol>
  </figure>;
}

export default function ConfirmationPathReplay({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [story, setStory] = useState<Story>("single");
  const [pairedCaseId, setPairedCaseId] = useState("depth_0_5_withdrawal");
  const [pairedDepth, setPairedDepth] = useState<PairedDepth>(0.5);
  const [tick, setTick] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [repeat, setRepeat] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const [pairedData, setPairedData] = useState<Partial<Record<PairedStory, LoadedPairedStory>>>({});
  const [pairedLoadError, setPairedLoadError] = useState(false);
  const reducedMotion = useReducedMotion();
  const selectedPair = story === "single" ? undefined : pairedData[story];
  const pairedCases = selectedPair?.bundle.cases ?? [];
  const fixtures = story === "single" ? [singleFixture]
    : story === "h2" ? pairedCases.filter((item) => item.scenario.depth_scale === pairedDepth)
      : pairedCases;
  const activeCaseId = story === "single" ? "single" : pairedCaseId;
  const fixture = story !== "single"
    ? pairedCases.find((item) => item.case_id === pairedCaseId) ?? pairedCases[1] ?? singleFixture
    : singleFixture;
  const records = fixture.records;
  const band = fixture.measurement.no_arbitrage_band_log;
  const horizon = fixture.measurement.horizon_ticks;
  const settings: WorldSettings = {
    capacity: fixture.scenario.capacity_fraction as Capacity,
    depth: fixture.scenario.depth_scale as 0.5 | 1 | 2,
    withdrawal: fixture.scenario.lp_policy ? fixture.scenario.lp_policy !== "static" : Boolean(fixture.scenario.adaptive_lp),
    panic: fixture.scenario.panic_enabled,
    fixedCap: false,
  };
  const row = records[tick];
  const world = useMemo(() => worldStateAt(fixture, tick), [fixture, tick]);
  const priceFormat = useMemo(() => new Intl.NumberFormat(locale === "es" ? "es-CO" : "en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 }), [locale]);
  const numberFormat = useMemo(() => new Intl.NumberFormat(locale === "es" ? "es-CO" : "en-US", { maximumFractionDigits: 2 }), [locale]);
  const inBand = Math.abs(row.log_error) <= band + 1e-12;
  const selectStory = (next: Story) => {
    setPlaying(false);
    setTick(0);
    setStory(next);
    setPairedLoadError(false);
    if (next === "h2") {
      setPairedDepth(0.5);
      setPairedCaseId("depth_0_5_withdrawal");
    }
    if (next === "h1") setPairedCaseId("high_capacity");
  };
  const selectPairedCase = (caseId: string) => {
    setPlaying(false);
    setTick(0);
    setPairedCaseId(caseId);
  };
  const selectPairedDepth = (depth: PairedDepth) => {
    setPlaying(false);
    setTick(0);
    setPairedDepth(depth);
    setPairedCaseId(depth === 0.5 ? "depth_0_5_withdrawal" : "depth_1_withdrawal");
  };

  useEffect(() => {
    if (!playing || reducedMotion) return;
    if (tick >= horizon) {
      if (repeat) setTick(0);
      else setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setTick((current) => Math.min(horizon, current + 1)), 950 / speed);
    return () => window.clearTimeout(timer);
  }, [playing, reducedMotion, repeat, speed, tick, horizon]);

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

  useEffect(() => {
    if (story === "single" || pairedData[story] || pairedLoadError) return;
    let active = true;
    const modules = story === "h1"
      ? Promise.all([
        import("../../../../../thesis/figures/data/web_replay/paired_h1_capacity.json"),
        import("../../../../../thesis/figures/data/web_replay/paired_h1_manifest.json"),
      ])
      : Promise.all([
        import("../../../../../thesis/figures/data/web_replay/paired_h2_withdrawal.json"),
        import("../../../../../thesis/figures/data/web_replay/paired_h2_manifest.json"),
      ]);
    modules.then(([bundleModule, manifestModule]) => {
      if (active) setPairedData((current) => ({
        ...current,
        [story]: { bundle: bundleModule.default as PairedBundle, manifest: manifestModule.default as ReplayManifest },
      }));
    }).catch(() => {
      if (active) setPairedLoadError(true);
    });
    return () => { active = false; };
  }, [story, pairedData, pairedLoadError]);

  const move = (offset: -1 | 1) => {
    setPlaying(false);
    setTick((current) => Math.min(horizon, Math.max(0, current + offset)));
  };
  const selectTick = (next: number) => {
    setPlaying(false);
    setTick(next);
  };
  const togglePlayback = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (!repeat && tick >= horizon) setTick(0);
    setPlaying(!reducedMotion);
  };

  if (story !== "single" && !selectedPair) {
    return <section className="confirmation-path-replay" aria-labelledby="confirmation-path-title">
      <h4 id="confirmation-path-title">{story === "h1" ? t.h1Title : t.pairedTitle}</h4>
      <p role={pairedLoadError ? "alert" : "status"}>{pairedLoadError ? t.failedPaired : t.loadingPaired}</p>
      {pairedLoadError && <button type="button" onClick={() => setPairedLoadError(false)}>{t.retryPaired}</button>}
    </section>;
  }

  return <section className="confirmation-path-replay" aria-labelledby="confirmation-path-title">
    <header className="confirmation-path-heading">
      <div><p className="eyebrow">{t.kicker} · {t.confirmationStage} · {t.seed} {fixture.scenario.seed}</p>
        <h4 id="confirmation-path-title">{story === "single" ? t.title : story === "h1" ? t.h1Title : t.pairedTitle}</h4>
        <p>{story === "single" ? t.intro : story === "h1" ? t.h1Intro : t.pairedIntro}</p></div>
      <span className="confirmation-path-badge">{t.synthetic} · {fixture.experiment}</span>
    </header>

    <div className="confirmation-path-stories" role="group" aria-label={t.storyLabel}>
      <span>{t.storyLabel}</span>
      <button type="button" aria-pressed={story === "single"} onClick={() => selectStory("single")}>{t.singleStory}</button>
      <button type="button" aria-pressed={story === "h1"} onClick={() => selectStory("h1")}>{t.h1Story}</button>
      <button type="button" aria-pressed={story === "h2"} onClick={() => selectStory("h2")}>{t.h2Story}</button>
    </div>

    {story === "h2" && <div className="confirmation-path-depth" role="group" aria-label={t.depthLabel}>
      <span>{t.depthLabel}</span>
      <button type="button" aria-pressed={pairedDepth === 0.5} onClick={() => selectPairedDepth(0.5)}>{t.shallowDepth}</button>
      <button type="button" aria-pressed={pairedDepth === 1} onClick={() => selectPairedDepth(1)}>{t.standardDepth}</button>
    </div>}

    {story !== "single" && <>
      <div className="confirmation-path-pair-summary" role="group" aria-label={t.choosePath}>
        {fixtures.map((caseFixture) => {
          const isH1 = story === "h1";
          const departure = Boolean(isH1 ? caseFixture.measurement.unconditional_later_departure : caseFixture.measurement.unconditional_five_tick_departure);
          const withdrawalTick = caseFixture.measurement.lp_withdrawal_tick === ""
            ? t.no
            : `${t.tick} ${caseFixture.measurement.lp_withdrawal_tick}`;
          const errorArea = Number(caseFixture.path_summary.integrated_absolute_excess_error);
          const recovery = caseFixture.measurement.recovery_confirm_tick === null
            ? t.no
            : `${t.tick} ${caseFixture.measurement.recovery_confirm_tick}`;
          const seriesTitle = story === "h2"
            ? caseFixture.scenario.lp_policy === "static" ? t.staticPolicy : t.withdrawalPolicy
            : caseFixture.case_id === "low_capacity" ? t.lowCapacity : t.highCapacity;
          return <button
            type="button"
            key={caseFixture.case_id}
            className={caseFixture.case_id === pairedCaseId ? "is-selected" : ""}
            aria-pressed={caseFixture.case_id === pairedCaseId}
            onClick={() => selectPairedCase(caseFixture.case_id ?? "withdrawal")}
          >
            <strong>{seriesTitle}</strong>
            {story === "h2" && <span>{t.depthLabel}: {caseFixture.scenario.depth_scale.toFixed(1)}</span>}
            <span>{t.recoveryTick}: {recovery}</span>
            {isH1
              ? <><span>{t.laterDepartureH1}: {departure ? t.yes : t.no}</span><span>{t.maximumError}: {format(Number(caseFixture.path_summary.maximum_absolute_log_error), locale)} ln</span></>
              : <><span>{t.withdrawalTick}: {withdrawalTick}</span><span>{t.laterDeparture}: {departure ? t.yes : t.no}</span><span>{t.maximumAbsoluteError}: {format(Number(caseFixture.path_summary.maximum_absolute_log_error), locale)} ln</span></>}
            <span>{t.integratedExcess}: {format(errorArea, locale)} ln·tick</span>
          </button>;
        })}
      </div>
      <p className="confirmation-path-paired-note">{story === "h1" ? t.h1Note : pairedDepth === 1 ? t.pairedDepthNote : t.pairedNote}</p>
    </>}

    <div className="confirmation-path-meta" aria-label={`${t.protocol} ${fixture.experiment}`}>
      <span>{t.protocol}<strong>{fixture.experiment}</strong></span>
      <span>{t.model}<strong>{fixture.model_version}</strong></span>
      <span>{t.seed}<strong>{fixture.scenario.seed}</strong></span>
      <span>κ · c<strong>{fixture.scenario.depth_scale.toFixed(1)} · {fixture.scenario.capacity_fraction.toFixed(3)}</strong></span>
      <span>{t.shock}<strong>{format(fixture.scenario.shock_log_return, locale)} ln</strong></span>
      <span>{story === "h1" ? t.lpPolicy : t.withdrawalTrigger}<strong>{story === "h1" || fixture.scenario.lp_trigger === "" || fixture.scenario.lp_trigger === null || fixture.scenario.lp_trigger === undefined ? (story === "h1" ? t.staticPolicy : "—") : `${format(Number(fixture.scenario.lp_trigger), locale)} ln`}</strong></span>
    </div>

    <div className="confirmation-path-views">
      <figure className="confirmation-path-scene">
        <figcaption><strong>{t.scene}</strong><span className="confirmation-path-scene-tick">{t.tick} {tick} / {horizon}</span></figcaption>
        <div className="confirmation-path-canvas"><WorldCanvas world={world} settings={settings} locale={locale} copy={microworldCopy[locale]} resetKey={resetKey} reducedMotion={reducedMotion} /></div>
      </figure>
      <ErrorPathChart fixtures={fixtures} activeCaseId={activeCaseId} tick={tick} locale={locale} onTick={selectTick} />
    </div>

    <div className="confirmation-path-transport">
      <div className="evidence-replay-buttons" role="group" aria-label={t.title}>
        <button type="button" onClick={() => move(-1)} disabled={tick === 0} aria-label={t.previous} title={t.previous}>←</button>
        <button type="button" className="evidence-replay-toggle" onClick={togglePlayback} aria-pressed={playing} aria-label={playing ? t.pause : t.play} aria-describedby={reducedMotion ? "confirmation-path-reduced-motion-note" : undefined} disabled={reducedMotion}>{playing ? t.pause : t.play}</button>
        <button type="button" onClick={() => move(1)} disabled={tick === horizon} aria-label={t.next} title={t.next}>→</button>
        <button type="button" onClick={() => { setPlaying(false); setTick(0); }} aria-label={t.restart} title={t.restart}>↺</button>
        <button type="button" onClick={() => setResetKey((current) => current + 1)} aria-label={microworldCopy[locale].resetView} title={microworldCopy[locale].resetView}>⟳</button>
        <button type="button" className="evidence-replay-repeat" onClick={() => setRepeat((current) => !current)} aria-pressed={repeat} aria-label={t.repeat} title={t.repeat}>↻</button>
      </div>
      <label className="evidence-replay-speed"><span>{t.speed}</span><select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option></select></label>
      <label className="evidence-replay-slider"><span>{t.tick} {tick} / {horizon}</span><input type="range" min="0" max={horizon} step="1" value={tick} aria-label={t.tick} aria-valuetext={`${t.tick} ${tick} / ${horizon}`} onChange={(event) => selectTick(Number(event.target.value))} /></label>
    </div>

    {reducedMotion && <p className="confirmation-path-reduced-motion-note" id="confirmation-path-reduced-motion-note" role="note">{t.reducedMotionNote}</p>}
    <p className="confirmation-path-caption" role="status" aria-live="polite" aria-atomic="true"><span>{t.tick} {row.tick} · {t.event}: {t.eventName(row.event)}</span>{eventCaption(fixture, row, locale)}</p>

    <dl className="confirmation-path-metrics">
      <div><dt>{t.cex}</dt><dd>{priceFormat.format(row.cex_price)}</dd></div>
      <div><dt>{t.dex}</dt><dd>{priceFormat.format(row.dex_price)}</dd></div>
      <div className={inBand ? "is-in-band" : "is-out-of-band"}><dt>{t.error} · {inBand ? t.inBand : t.outOfBand}</dt><dd>{row.log_error >= 0 ? "+" : "−"}{format(Math.abs(row.log_error), locale)} <small>ln</small></dd></div>
      <div><dt>{t.reserves}</dt><dd>{t.reserveX} {numberFormat.format(row.reserve_x)}<small> X</small><br />{t.reserveY} {numberFormat.format(row.reserve_y)}<small> Y</small></dd></div>
    </dl>

    <p className="confirmation-path-note">{t.sceneNote}</p>
    <details className="evidence-replay-table-disclosure confirmation-path-table">
      <summary>{t.table}</summary>
      <div className="evidence-replay-table-wrap"><table>
        <thead><tr>{t.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{records.map((record) => <tr key={record.tick} aria-current={record.tick === tick ? "step" : undefined}>
          <th scope="row">{record.tick}</th><td>{format(record.cex_price, locale)}</td><td>{format(record.dex_price, locale)}</td><td>{format(record.log_error, locale)}</td><td>{numberFormat.format(record.reserve_x)}</td><td>{numberFormat.format(record.reserve_y)}</td><td>{t.eventName(record.event)}</td>
        </tr>)}</tbody>
      </table></div>
    </details>
    <footer className="confirmation-path-provenance">
      <p>{story === "single" ? t.limits : story === "h1" ? t.h1Note : pairedDepth === 1 ? t.pairedDepthNote : t.pairedNote}</p>
      <div className="evidence-replay-source-links">
        <a href={(story === "single" ? researchDataFiles.pathReplay : story === "h1" ? researchDataFiles.pairedH1PathReplay : researchDataFiles.pairedPathReplay).url} target="_blank" rel="noreferrer">{t.fixture} ↗</a>
        <a href={(story === "single" ? researchDataFiles.pathReplayManifest : story === "h1" ? researchDataFiles.pairedH1PathReplayManifest : researchDataFiles.pairedPathReplayManifest).url} target="_blank" rel="noreferrer">{t.provenance} ↗</a>
        <a href={(story === "h1" ? researchDataFiles.capacityFactorialPaths : researchDataFiles.confirmationEventLandmarks).url} target="_blank" rel="noreferrer">{story === "h1" ? t.acceptedSummary : t.source} ↗</a>
      </div>
      <p className="confirmation-path-hashes"><span>{t.protocol}: {fixture.experiment}</span><span>{t.model}: {fixture.model_version}</span><span>{t.hash}: <code>{story === "single" ? manifest.fixture_sha256 : selectedPair?.manifest.fixture_sha256}</code></span></p>
    </footer>
  </section>;
}
