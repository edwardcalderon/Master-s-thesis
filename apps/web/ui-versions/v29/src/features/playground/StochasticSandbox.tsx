import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import type { Locale } from "@tesis/content";
import type { PlaygroundCopy } from "./Playground";
import PriceLineChart from "./PriceLineChart";
import {
  runStochasticCondition,
  STOCHASTIC_DEFAULT_CONFIG,
  STOCHASTIC_MODEL_VERSION,
  type StochasticPoint,
} from "./stochasticModel";
import {
  createStochasticSavedScenarioStore,
  createStochasticScenarioSnapshot,
  MAX_STOCHASTIC_SAVED_SCENARIOS,
  MAX_STOCHASTIC_SAVED_SCENARIO_NAME_LENGTH,
  MAX_STOCHASTIC_SAVED_SCENARIOS_BYTES,
  MAX_STOCHASTIC_SCENARIO_BYTES,
  parseStochasticSavedScenarioStore,
  parseStochasticScenarioSnapshot,
  STOCHASTIC_SCENARIO_STORAGE_KEY,
  StochasticScenarioError,
  type StochasticSavedScenario,
  type StochasticScenarioInputs,
} from "./stochasticScenario";
import WorldCanvas from "../microworld/WorldCanvas";
import { microworldCopy } from "../microworld/copy";
import { createWorld } from "../microworld/simulation";
import type { Capacity, WorldEvent, WorldSettings, WorldState } from "../microworld/types";
import { useReducedMotion } from "../research/useReducedMotion";

type Props = { locale: Locale; copy: PlaygroundCopy };
type ScenarioStatus = "idle" | "copied" | "copyFailed" | "downloaded" | "imported" | "invalidJson" | "unsupportedVersion" | "invalidInputs" | "tooLarge" | "saved" | "appliedSaved" | "deletedSaved" | "nameRequired" | "nameTooLong" | "duplicateName" | "slotLimit" | "selectSaved" | "savedStoreInvalid" | "savedStoreUnsupported" | "storageUnavailable" | "storageFull";

const HORIZON = STOCHASTIC_DEFAULT_CONFIG.horizon_ticks;
const SPEEDS = [0.5, 1, 2] as const;

function numberLabel(value: number, locale: Locale, digits = 3) {
  return new Intl.NumberFormat(locale === "es" ? "es-ES" : "en-US", {
    maximumFractionDigits: digits,
  }).format(value);
}

function eventCaptions(point: StochasticPoint, returnTick: number | null, copy: PlaygroundCopy) {
  if (point.tick === 0) return copy.stochasticInitialCaption;
  const events: string[] = [];
  if (point.cexLogReturn !== 0) events.push(copy.stochasticShockCaption);
  if (point.noiseSide !== null) events.push(copy.stochasticNoiseCaption);
  if (point.panicFired) events.push(copy.stochasticPanicCaption);
  else if (point.trendSide !== null) events.push(copy.stochasticTrendCaption);
  if (point.lpWithdrawn) events.push(copy.stochasticWithdrawalCaption);
  if ((point.arbitrageOrderInputUsed ?? 0) > 0) events.push(copy.stochasticArbitrageCaption);
  if (returnTick !== null && point.tick === returnTick + 1) events.push(copy.stochasticReturnCaption);
  return events.length ? events.join(" ") : copy.stochasticQuietCaption;
}

function eventsForPoint(point: StochasticPoint, returnReached: boolean): WorldEvent[] {
  const events: WorldEvent[] = [];
  if (point.cexLogReturn !== 0) events.push("shock");
  if (point.noiseSide !== null) events.push("noise");
  if (point.panicFired) events.push("panic");
  else if (point.trendSide !== null) events.push("trend");
  if (point.lpWithdrawn) events.push("withdrawal");
  if ((point.arbitrageOrderInputUsed ?? 0) > 0) events.push("arbitrage");
  if (returnReached) events.push("return");
  return events.length ? events : ["waiting"];
}

function worldAtTick(points: StochasticPoint[], cursor: number, returnReached: boolean): WorldState {
  const point = points[cursor] ?? points[0];
  const previous = points[Math.max(cursor - 1, 0)] ?? point;
  const history = points.slice(0, cursor + 1).map((entry) => ({
    tick: entry.tick,
    error: entry.logError,
    outsideBand: Math.abs(entry.logError) > STOCHASTIC_DEFAULT_CONFIG.no_arbitrage_band_log,
  }));
  let inBandRun = 0;
  for (let index = history.length - 1; index >= 0 && !history[index].outsideBand; index -= 1) inBandRun += 1;
  const visible = points.slice(0, cursor + 1);
  const withdrawal = visible.find((entry) => entry.lpWithdrawn);
  const departures = visible.reduce((count, entry, index) => {
    const wasInBand = index > 0 && Math.abs(visible[index - 1].logError) <= STOCHASTIC_DEFAULT_CONFIG.no_arbitrage_band_log;
    return count + Number(returnReached && wasInBand && Math.abs(entry.logError) > STOCHASTIC_DEFAULT_CONFIG.no_arbitrage_band_log);
  }, 0);
  const recentEvents = eventsForPoint(point, returnReached && inBandRun >= STOCHASTIC_DEFAULT_CONFIG.sustained_band_ticks);
  const base = createWorld(1);
  return {
    ...base,
    initialReserveX: STOCHASTIC_DEFAULT_CONFIG.initial_reserve_x,
    reserveX: point.reserveX,
    reserveY: point.reserveY,
    cexPrice: point.cexPrice,
    tick: point.tick,
    error: point.logError,
    previousPoolPrice: previous.dexPrice,
    panicUsed: visible.some((entry) => entry.panicFired),
    withdrawn: Boolean(withdrawal),
    withdrawalTick: withdrawal?.tick ?? 0,
    inBandRun,
    recovered: returnReached && inBandRun >= STOCHASTIC_DEFAULT_CONFIG.sustained_band_ticks,
    wasInBand: Math.abs(point.logError) <= STOCHASTIC_DEFAULT_CONFIG.no_arbitrage_band_log,
    departures,
    ratio: 0,
    delta: 0,
    correctionLimit: 0,
    propositionState: "idle",
    lastEvent: recentEvents.at(-1) ?? "waiting",
    lastShockLogReturn: point.cexLogReturn,
    shockTick: visible.find((entry) => entry.cexLogReturn !== 0)?.tick ?? -1,
    nextShockTick: HORIZON + 1,
    forceShock: false,
    forcedShockLogReturn: null,
    randomState: 0,
    history,
    recentEvents,
  };
}

function mapScenarioError(error: unknown): ScenarioStatus {
  if (!(error instanceof StochasticScenarioError)) return "invalidJson";
  switch (error.code) {
    case "invalid-json": return "invalidJson";
    case "unsupported-version": return "unsupportedVersion";
    case "invalid-inputs": return "invalidInputs";
    case "too-large": return "tooLarge";
    case "invalid-store": return "savedStoreInvalid";
  }
}

export default function StochasticSandbox({ locale, copy }: Props) {
  const [seed, setSeed] = useState(1);
  const [shock, setShock] = useState<-0.1 | 0.1>(-0.1);
  const [capacity, setCapacity] = useState<StochasticScenarioInputs["capacityFraction"]>(0.03);
  const [adaptiveLiquidity, setAdaptiveLiquidity] = useState(true);
  const [capacityReference, setCapacityReference] = useState<StochasticScenarioInputs["capacityReference"]>("current_reserves");
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [cameraResetKey, setCameraResetKey] = useState(0);
  const [scenarioName, setScenarioName] = useState("");
  const [savedScenarios, setSavedScenarios] = useState<StochasticSavedScenario[]>([]);
  const [selectedSavedId, setSelectedSavedId] = useState("");
  const [savedStoreReady, setSavedStoreReady] = useState(false);
  const [savedStoreLocked, setSavedStoreLocked] = useState(false);
  const [scenarioStatus, setScenarioStatus] = useState<ScenarioStatus>("idle");
  const fileRef = useRef<HTMLInputElement>(null);
  const reducedMotion = useReducedMotion();

  const inputs = useMemo<StochasticScenarioInputs>(() => ({
    seed,
    currentTick: cursor,
    shockLogReturn: shock,
    capacityFraction: capacity,
    adaptiveLiquidity,
    capacityReference,
  }), [adaptiveLiquidity, capacity, capacityReference, cursor, seed, shock]);
  const result = useMemo(() => runStochasticCondition(
    STOCHASTIC_DEFAULT_CONFIG,
    shock,
    seed,
    "browser-stochastic-v0.4",
    capacity,
    adaptiveLiquidity,
    capacityReference,
  ), [adaptiveLiquidity, capacity, capacityReference, seed, shock]);
  const visiblePoints = result.points.slice(0, cursor + 1);
  const currentPoint = visiblePoints.at(-1) ?? result.points[0];
  const inBandTicks = visiblePoints.slice(1).reduce((count, point) => count + Number(Math.abs(point.logError) <= STOCHASTIC_DEFAULT_CONFIG.no_arbitrage_band_log), 0);
  let currentBandRun = 0;
  for (let index = visiblePoints.length - 1; index >= 0 && Math.abs(visiblePoints[index].logError) <= STOCHASTIC_DEFAULT_CONFIG.no_arbitrage_band_log; index -= 1) currentBandRun += 1;
  const returnReached = currentBandRun >= STOCHASTIC_DEFAULT_CONFIG.sustained_band_ticks;
  const world = useMemo(() => worldAtTick(result.points, cursor, returnReached), [cursor, result.points, returnReached]);
  const settings = useMemo<WorldSettings>(() => ({
    capacity: capacity as Capacity,
    depth: 1,
    withdrawal: adaptiveLiquidity,
    panic: true,
    fixedCap: capacityReference === "initial_reserves",
  }), [adaptiveLiquidity, capacity, capacityReference]);
  const visibleOrders = visiblePoints.slice(1);
  const meanAbsoluteError = visibleOrders.length
    ? visibleOrders.reduce((sum, point) => sum + Math.abs(point.logError), 0) / visibleOrders.length
    : 0;
  const minimumDepth = Math.min(...visiblePoints.map((point) => Math.sqrt(point.reserveX * point.reserveY)));
  const noiseOrders = visibleOrders.filter((point) => (point.noiseInput ?? 0) > 0).length;
  const trendOrders = visibleOrders.filter((point) => point.trendSide !== null && !point.panicFired).length;
  const panicOrders = visibleOrders.filter((point) => point.panicFired).length;
  const arbitrageOrders = visibleOrders.filter((point) => (point.arbitrageOrderInputUsed ?? 0) > 0).length;
  const currentCaption = eventCaptions(currentPoint, result.summary.sustainedReturnTick, copy);

  const stopAndRestart = () => {
    setPlaying(false);
    setCursor(0);
    setCameraResetKey((value) => value + 1);
  };

  const applyInputs = (next: StochasticScenarioInputs) => {
    setPlaying(false);
    setSeed(next.seed);
    setShock(next.shockLogReturn);
    setCapacity(next.capacityFraction);
    setAdaptiveLiquidity(next.adaptiveLiquidity);
    setCapacityReference(next.capacityReference);
    setCursor(next.currentTick);
    setCameraResetKey((value) => value + 1);
  };

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STOCHASTIC_SCENARIO_STORAGE_KEY);
      if (stored) {
        const saved = parseStochasticSavedScenarioStore(stored);
        setSavedScenarios(saved);
        setSelectedSavedId(saved[0]?.id ?? "");
      }
    } catch (error) {
      setSavedStoreLocked(true);
      setScenarioStatus(mapScenarioError(error) === "invalidJson" ? "storageUnavailable" : mapScenarioError(error));
    } finally {
      setSavedStoreReady(true);
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    if (reducedMotion) {
      setPlaying(false);
      return;
    }
    if (cursor >= HORIZON && !repeat) {
      setPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setCursor((current) => current >= HORIZON ? (repeat ? 0 : current) : current + 1);
    }, 1000 / speed);
    return () => window.clearInterval(timer);
  }, [cursor, playing, reducedMotion, repeat, speed]);

  useEffect(() => {
    if (!playing) return;
    const pauseWhenHidden = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, [playing]);

  const storeScenarios = (next: StochasticSavedScenario[], success: "saved" | "deletedSaved") => {
    if (!savedStoreReady || savedStoreLocked) return false;
    try {
      const serialized = JSON.stringify(createStochasticSavedScenarioStore(next));
      if (new TextEncoder().encode(serialized).byteLength > MAX_STOCHASTIC_SAVED_SCENARIOS_BYTES) {
        setScenarioStatus("tooLarge");
        return false;
      }
      window.localStorage.setItem(STOCHASTIC_SCENARIO_STORAGE_KEY, serialized);
      setSavedScenarios(next);
      setSelectedSavedId(next[0]?.id ?? "");
      setScenarioStatus(success);
      return true;
    } catch (error) {
      const name = typeof error === "object" && error !== null && "name" in error ? String(error.name) : "";
      setScenarioStatus(name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED" ? "storageFull" : "storageUnavailable");
      return false;
    }
  };

  const saveScenario = () => {
    if (savedStoreLocked) {
      setScenarioStatus("savedStoreInvalid");
      return;
    }
    const name = scenarioName.trim();
    if (!name) return setScenarioStatus("nameRequired");
    if (name.length > MAX_STOCHASTIC_SAVED_SCENARIO_NAME_LENGTH) return setScenarioStatus("nameTooLong");
    if (savedScenarios.length >= MAX_STOCHASTIC_SAVED_SCENARIOS) return setScenarioStatus("slotLimit");
    if (savedScenarios.some((saved) => saved.name.toLocaleLowerCase("en-US") === name.toLocaleLowerCase("en-US"))) {
      return setScenarioStatus("duplicateName");
    }
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const entry: StochasticSavedScenario = {
      id,
      name,
      savedAt: new Date().toISOString(),
      snapshot: createStochasticScenarioSnapshot(inputs),
    };
    if (storeScenarios([entry, ...savedScenarios], "saved")) setScenarioName("");
  };

  const applySavedScenario = () => {
    const saved = savedScenarios.find((entry) => entry.id === selectedSavedId);
    if (!saved) return setScenarioStatus("selectSaved");
    try {
      applyInputs(parseStochasticScenarioSnapshot(JSON.stringify(saved.snapshot)));
      setScenarioStatus("appliedSaved");
    } catch (error) {
      setScenarioStatus(mapScenarioError(error));
    }
  };

  const deleteSavedScenario = () => {
    if (savedStoreLocked) return setScenarioStatus("savedStoreInvalid");
    if (!savedScenarios.some((entry) => entry.id === selectedSavedId)) return setScenarioStatus("selectSaved");
    storeScenarios(savedScenarios.filter((entry) => entry.id !== selectedSavedId), "deletedSaved");
  };

  const copyScenario = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(createStochasticScenarioSnapshot(inputs), null, 2));
      setScenarioStatus("copied");
    } catch {
      setScenarioStatus("copyFailed");
    }
  };

  const downloadScenario = () => {
    const snapshot = createStochasticScenarioSnapshot(inputs);
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `thesis-playground-stochastic-model-${STOCHASTIC_MODEL_VERSION}-seed-${seed}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setScenarioStatus("downloaded");
  };

  const importScenario = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (file.size > MAX_STOCHASTIC_SCENARIO_BYTES) return setScenarioStatus("tooLarge");
    try {
      applyInputs(parseStochasticScenarioSnapshot(await file.text()));
      setScenarioStatus("imported");
    } catch (error) {
      setScenarioStatus(mapScenarioError(error));
    }
  };

  const scenarioMessages: Record<Exclude<ScenarioStatus, "idle">, string> = {
    copied: copy.copied,
    copyFailed: copy.copyFailed,
    downloaded: copy.downloaded,
    imported: copy.imported,
    invalidJson: copy.invalidScenarioJson,
    unsupportedVersion: copy.unsupportedScenario,
    invalidInputs: copy.invalidScenarioInputs,
    tooLarge: copy.scenarioTooLarge,
    saved: copy.saved,
    appliedSaved: copy.appliedSaved,
    deletedSaved: copy.deletedSaved,
    nameRequired: copy.nameRequired,
    nameTooLong: copy.nameTooLong,
    duplicateName: copy.duplicateName,
    slotLimit: copy.slotLimit,
    selectSaved: copy.selectSaved,
    savedStoreInvalid: copy.savedStoreInvalid,
    savedStoreUnsupported: copy.savedStoreUnsupported,
    storageUnavailable: copy.storageUnavailable,
    storageFull: copy.storageFull,
  };

  const microCopy = microworldCopy[locale];
  const formattedPrice = new Intl.NumberFormat(locale === "es" ? "es-ES" : "en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 });

  return <div className="stochastic-sandbox">
    <div className="stochastic-grid">
      <aside className="stochastic-controls" aria-label={copy.assumptions}>
        <div className="playground-control-heading">
          <p className="eyebrow">{copy.stochasticTab} · {STOCHASTIC_MODEL_VERSION}</p>
          <h3>{copy.stochasticTitle}</h3>
          <p>{copy.stochasticIntro}</p>
        </div>
        <label className="range-control stochastic-seed-control">
          <span>{copy.stochasticSeed}<strong>{seed}</strong></span>
          <input type="number" min="0" max="999999999" step="1" value={seed} onChange={(event) => {
            const value = Number(event.target.value);
            if (Number.isSafeInteger(value) && value >= 0 && value <= 999_999_999) {
              setSeed(value);
              stopAndRestart();
            }
          }} />
          <small>{copy.stochasticSeedHelp}</small>
        </label>
        <div className="stochastic-control-pair">
          <label className="range-control"><span>{copy.stochasticShock}</span><select value={shock} onChange={(event) => { setShock(Number(event.target.value) as -0.1 | 0.1); stopAndRestart(); }}>
            <option value={-0.1}>−0.10 ln</option><option value={0.1}>+0.10 ln</option>
          </select></label>
          <label className="range-control"><span>{copy.stochasticCapacity}</span><select value={capacity} onChange={(event) => { setCapacity(Number(event.target.value) as StochasticScenarioInputs["capacityFraction"]); stopAndRestart(); }}>
            <option value={0}>0%</option><option value={0.005}>0.5%</option><option value={0.03}>3%</option>
          </select></label>
        </div>
        <label className="range-control"><span>{copy.stochasticCapacityBasis}</span><select value={capacityReference} onChange={(event) => { setCapacityReference(event.target.value as StochasticScenarioInputs["capacityReference"]); stopAndRestart(); }}>
          <option value="current_reserves">{copy.stochasticCapacityCurrent}</option>
          <option value="initial_reserves">{copy.stochasticCapacityInitial}</option>
        </select></label>
        <label className="range-control"><span>{copy.stochasticLiquidityRule}</span><select value={adaptiveLiquidity ? "adaptive" : "static"} onChange={(event) => { setAdaptiveLiquidity(event.target.value === "adaptive"); stopAndRestart(); }}>
          <option value="static">{copy.stochasticLiquidityStatic}</option>
          <option value="adaptive">{copy.stochasticLiquidityAdaptive}</option>
        </select></label>
        <p className="stochastic-limit-note">{copy.stochasticLimits}</p>
        <div className="playground-scenario-actions">
          <button className="button button-quiet" type="button" onClick={copyScenario}>{copy.copyScenario}</button>
          <button className="button button-quiet" type="button" onClick={downloadScenario}>{copy.downloadScenario}</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importScenario} />
          <button className="button button-quiet" type="button" onClick={() => fileRef.current?.click()}>{copy.importScenario}</button>
        </div>
        <details className="playground-saved-scenarios">
          <summary><span>{copy.savedScenarios}</span><small>{savedScenarios.length} / {MAX_STOCHASTIC_SAVED_SCENARIOS}</small></summary>
          <div className="playground-saved-scenarios-panel">
            <label><span>{copy.scenarioName}</span><input value={scenarioName} maxLength={MAX_STOCHASTIC_SAVED_SCENARIO_NAME_LENGTH} onChange={(event) => setScenarioName(event.target.value)} /></label>
            <button className="button button-quiet" type="button" onClick={saveScenario} disabled={savedStoreLocked || !savedStoreReady}>{copy.saveScenario}</button>
            <label><span>{copy.chooseSavedScenario}</span><select value={selectedSavedId} onChange={(event) => setSelectedSavedId(event.target.value)}>
              <option value="">{savedScenarios.length ? copy.chooseSavedScenario : copy.noSavedScenarios}</option>
              {savedScenarios.map((saved) => <option key={saved.id} value={saved.id}>{saved.name}</option>)}
            </select></label>
            <div className="playground-saved-scenario-actions">
              <button className="button button-quiet" type="button" onClick={applySavedScenario} disabled={!selectedSavedId}>{copy.applySavedScenario}</button>
              <button className="button button-quiet" type="button" onClick={deleteSavedScenario} disabled={!selectedSavedId}>{copy.deleteSavedScenario}</button>
            </div>
            <p>{copy.savedScenarioNote}</p>
          </div>
        </details>
        <p className="playground-scenario-status" role="status" aria-live="polite" aria-atomic="true">{scenarioStatus === "idle" ? "" : scenarioMessages[scenarioStatus]}</p>
      </aside>

      <div className="stochastic-results">
        <div className="playground-result-heading">
          <div><p className="eyebrow">{copy.stochasticReplay} · {copy.stochasticTick} {cursor}/{HORIZON}</p><h3>{copy.stochasticTitle}</h3></div>
          <span className="playground-run-mark"><i className="status-dot" />{copy.stochasticScope}</span>
        </div>
        <div className="stochastic-scene">
          <WorldCanvas world={world} settings={settings} locale={locale} copy={microCopy} resetKey={cameraResetKey} reducedMotion={reducedMotion} />
        </div>
        <div className="stochastic-caption" aria-live="polite" aria-atomic="true">
          <p className="eyebrow">{copy.stochasticCaption} · {copy.stochasticTick} {cursor}</p>
          <p>{currentCaption}</p>
        </div>
        <PriceLineChart points={visiblePoints} band={STOCHASTIC_DEFAULT_CONFIG.no_arbitrage_band_log} locale={locale} currentTick={cursor} labels={{ cex: copy.cex, dex: copy.dex, band: copy.noArbitrage, tick: copy.tick }} />
        <div className="stochastic-metrics" aria-label={copy.stochasticOrderCounts}>
          <div><span>{copy.stochasticMeanError}</span><strong>{numberLabel(meanAbsoluteError, locale, 4)}</strong></div>
          <div><span>{copy.stochasticMinimumDepth}</span><strong>{numberLabel(minimumDepth, locale, 0)}</strong></div>
          <div><span>{copy.stochasticNoiseOrders}</span><strong>{noiseOrders}</strong></div>
          <div><span>{copy.stochasticTrendOrders}</span><strong>{trendOrders}</strong></div>
          <div><span>{copy.stochasticPanicOrders}</span><strong>{panicOrders}</strong></div>
          <div><span>{copy.stochasticArbitrageOrders}</span><strong>{arbitrageOrders}</strong></div>
        </div>
        <div className="stochastic-playback">
          <label className="stochastic-seek"><span>{copy.stochasticTick} {cursor}/{HORIZON}</span><input type="range" min="0" max={HORIZON} value={cursor} onChange={(event) => { setPlaying(false); setCursor(Number(event.target.value)); }} /></label>
          <div className="stochastic-playback-controls">
            <button className="button button-quiet" type="button" aria-label={copy.stochasticPrevious} title={copy.stochasticPrevious} disabled={cursor === 0} onClick={() => { setPlaying(false); setCursor((value) => Math.max(0, value - 1)); }}>←</button>
            <button className="button button-primary" type="button" onClick={() => setPlaying((value) => !value)} disabled={reducedMotion || (!repeat && cursor >= HORIZON)}>{playing ? copy.stochasticPause : copy.stochasticPlay}</button>
            <button className="button button-quiet" type="button" aria-label={copy.stochasticNext} title={copy.stochasticNext} disabled={cursor >= HORIZON} onClick={() => { setPlaying(false); setCursor((value) => Math.min(HORIZON, value + 1)); }}>→</button>
            <button className="button button-quiet" type="button" aria-label={copy.stochasticRestart} title={copy.stochasticRestart} onClick={stopAndRestart}>↻</button>
            <button className="button button-quiet stochastic-repeat" type="button" aria-pressed={repeat} onClick={() => setRepeat((value) => !value)}>{copy.stochasticRepeat}</button>
            <label className="stochastic-speed"><span>{copy.stochasticSpeed}</span><select value={speed} onChange={(event) => setSpeed(Number(event.target.value) as (typeof SPEEDS)[number])}>
              {SPEEDS.map((value) => <option key={value} value={value}>{value}×</option>)}
            </select></label>
          </div>
          {reducedMotion && <p className="stochastic-motion-note">{copy.stochasticReducedMotion}</p>}
        </div>
        <p className="stochastic-boundary">{copy.stochasticBoundary}</p>
      </div>
    </div>
  </div>;
}
