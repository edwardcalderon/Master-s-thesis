import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import type { Locale } from "@tesis/content";
import { MODEL_VERSION, runFixedSale, runTracking } from "./model";
import PriceLineChart from "./PriceLineChart";
import {
  createSavedScenarioStore,
  createScenarioSnapshot,
  MAX_SAVED_SCENARIOS,
  MAX_SAVED_SCENARIO_NAME_LENGTH,
  MAX_SAVED_SCENARIOS_BYTES,
  parseSavedScenarioStore,
  parseScenarioSnapshot,
  SAVED_SCENARIOS_STORAGE_KEY,
  SavedScenarioStoreError,
  ScenarioFormatError,
  type SavedScenario,
  type ScenarioImportError,
  type ScenarioInputs,
  type SavedScenarioStoreErrorCode,
} from "./scenario";
import TickSequence from "./TickSequence";

const StochasticSandbox = lazy(() => import("./StochasticSandbox"));

type ScenarioStatus = "idle" | "copied" | "copyFailed" | "downloaded" | "imported" | "invalidJson" | "unsupportedVersion" | "invalidInputs" | "tooLarge" | "saved" | "appliedSaved" | "deletedSaved" | "nameRequired" | "nameTooLong" | "duplicateName" | "slotLimit" | "selectSaved" | "savedStoreInvalid" | "savedStoreUnsupported" | "storageUnavailable" | "storageFull";

export type PlaygroundCopy = {
  kicker: string;
  title: string;
  intro: string;
  scope: string;
  trackingTab: string;
  depthTab: string;
  trackingTitle: string;
  trackingIntro: string;
  depthTitle: string;
  depthIntro: string;
  shock: string;
  arbitrage: string;
  band: string;
  delay: string;
  horizon: string;
  sale: string;
  remaining: string;
  noArbitrage: string;
  cex: string;
  dex: string;
  maxError: string;
  excessError: string;
  returnTick: string;
  noReturn: string;
  tick: string;
  fullDepth: string;
  reducedDepth: string;
  impact: string;
  priceMove: string;
  assumptions: string;
  model: string;
  config: string;
  assumptionsText: string;
  copyScenario: string;
  copied: string;
  copyFailed: string;
  downloadScenario: string;
  downloaded: string;
  importScenario: string;
  imported: string;
  invalidScenarioJson: string;
  unsupportedScenario: string;
  invalidScenarioInputs: string;
  scenarioTooLarge: string;
  scenarioInstructions: string;
  savedScenarios: string;
  scenarioName: string;
  saveScenario: string;
  chooseSavedScenario: string;
  noSavedScenarios: string;
  applySavedScenario: string;
  deleteSavedScenario: string;
  savedScenarioNote: string;
  saved: string;
  appliedSaved: string;
  deletedSaved: string;
  nameRequired: string;
  nameTooLong: string;
  duplicateName: string;
  slotLimit: string;
  selectSaved: string;
  savedStoreInvalid: string;
  savedStoreUnsupported: string;
  storageUnavailable: string;
  storageFull: string;
  disabled: string;
  low: string;
  high: string;
  shockRange: string;
  capacityHelp: string;
  bandHelp: string;
  ticks: string;
  saleHelp: string;
  remainingHelp: string;
  withdrawalText: string;
  stochasticTab: string;
  stochasticTitle: string;
  stochasticIntro: string;
  stochasticScope: string;
  stochasticLoading: string;
  stochasticSeed: string;
  stochasticShock: string;
  stochasticCapacity: string;
  stochasticCapacityBasis: string;
  stochasticCapacityCurrent: string;
  stochasticCapacityInitial: string;
  stochasticLiquidityRule: string;
  stochasticLiquidityStatic: string;
  stochasticLiquidityAdaptive: string;
  stochasticSeedHelp: string;
  stochasticLimits: string;
  stochasticReplay: string;
  stochasticPrevious: string;
  stochasticPlay: string;
  stochasticPause: string;
  stochasticNext: string;
  stochasticRestart: string;
  stochasticRepeat: string;
  stochasticSpeed: string;
  stochasticTick: string;
  stochasticCaption: string;
  stochasticInitialCaption: string;
  stochasticQuietCaption: string;
  stochasticShockCaption: string;
  stochasticNoiseCaption: string;
  stochasticTrendCaption: string;
  stochasticPanicCaption: string;
  stochasticWithdrawalCaption: string;
  stochasticArbitrageCaption: string;
  stochasticReturnCaption: string;
  stochasticMeanError: string;
  stochasticMinimumDepth: string;
  stochasticOrderCounts: string;
  stochasticNoiseOrders: string;
  stochasticTrendOrders: string;
  stochasticPanicOrders: string;
  stochasticArbitrageOrders: string;
  stochasticBoundary: string;
  stochasticSaveError: string;
  stochasticReducedMotion: string;
};

type Props = { locale: Locale; copy: PlaygroundCopy; presentation?: "section" | "dashboard" };

function numberLabel(value: number, digits = 3, locale: Locale = "en") {
  return new Intl.NumberFormat(locale === "es" ? "es-ES" : "en-US", { maximumFractionDigits: digits }).format(value);
}

export default function Playground({ locale, copy, presentation = "section" }: Props) {
  const [mode, setMode] = useState<"tracking" | "depth" | "stochastic">("tracking");
  const [shock, setShock] = useState(0.1);
  const [capacity, setCapacity] = useState<number>(0.03);
  const [band, setBand] = useState(0.003);
  const [delay, setDelay] = useState(0);
  const [horizon, setHorizon] = useState(20);
  const [sale, setSale] = useState(500);
  const [remaining, setRemaining] = useState(0.45);
  const [scenarioStatus, setScenarioStatus] = useState<ScenarioStatus>("idle");
  const [scenarioName, setScenarioName] = useState("");
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>([]);
  const [selectedSavedId, setSelectedSavedId] = useState("");
  const [savedStoreLocked, setSavedStoreLocked] = useState(false);
  const [savedStoreReady, setSavedStoreReady] = useState(false);
  const scenarioFileRef = useRef<HTMLInputElement>(null);

  const applyScenarioInputs = (inputs: ScenarioInputs) => {
    if (inputs.mode === "tracking") {
      setMode("tracking");
      setShock(inputs.parameters.shockLogReturn);
      setCapacity(inputs.parameters.capacityFraction);
      setBand(inputs.parameters.noArbitrageBandLog);
      setDelay(inputs.parameters.executionDelayTicks);
      setHorizon(inputs.parameters.horizonTicks);
    } else {
      setMode("depth");
      setSale(inputs.parameters.fixedSaleX);
      setRemaining(inputs.parameters.remainingReserveFraction);
    }
  };

  const storeScenarioState = (scenarios: SavedScenario[], success: "saved" | "deletedSaved") => {
    if (!savedStoreReady || savedStoreLocked) return false;
    try {
      const serialized = JSON.stringify(createSavedScenarioStore(scenarios));
      if (new TextEncoder().encode(serialized).byteLength > MAX_SAVED_SCENARIOS_BYTES) {
        setScenarioStatus("tooLarge");
        return false;
      }
      window.localStorage.setItem(SAVED_SCENARIOS_STORAGE_KEY, serialized);
      setSavedScenarios(scenarios);
      setSelectedSavedId(scenarios[0]?.id ?? "");
      setScenarioStatus(success);
      return true;
    } catch (error) {
      const name = typeof error === "object" && error !== null && "name" in error ? String(error.name) : "";
      setScenarioStatus(name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED" ? "storageFull" : "storageUnavailable");
      return false;
    }
  };

  useEffect(() => {
    try {
      const serialized = window.localStorage.getItem(SAVED_SCENARIOS_STORAGE_KEY);
      if (serialized) {
        const scenarios = parseSavedScenarioStore(serialized);
        setSavedScenarios(scenarios);
        setSelectedSavedId(scenarios[0]?.id ?? "");
      }
    } catch (error) {
      setSavedStoreLocked(true);
      const statusByError: Record<SavedScenarioStoreErrorCode, ScenarioStatus> = {
        "invalid-json": "savedStoreInvalid",
        "invalid-store": "savedStoreInvalid",
        "unsupported-version": "savedStoreUnsupported",
        "too-large": "tooLarge",
      };
      setScenarioStatus(error instanceof SavedScenarioStoreError ? statusByError[error.code] : "storageUnavailable");
    } finally {
      setSavedStoreReady(true);
    }
  }, []);

  const trackingParameters = useMemo(() => ({
    shockLogReturn: shock,
    shockTick: 1,
    horizonTicks: horizon,
    executionDelayTicks: delay,
    noArbitrageBandLog: band,
    capacityFraction: capacity
  }), [band, capacity, delay, horizon, shock]);
  const tracking = useMemo(() => runTracking(trackingParameters), [trackingParameters]);
  const fullDepth = useMemo(() => runFixedSale(sale, 1), [sale]);
  const reducedDepth = useMemo(() => runFixedSale(sale, remaining), [remaining, sale]);

  const scenarioSnapshot = () => mode === "tracking"
    ? createScenarioSnapshot(
      { mode: "tracking", parameters: trackingParameters },
      { maxAbsoluteLogError: tracking.maxAbsoluteLogError, maxExcessError: tracking.maxExcessError, sustainedReturnTick: tracking.sustainedReturnTick }
    )
    : createScenarioSnapshot(
      { mode: "depth", parameters: { fixedSaleX: sale, remainingReserveFraction: remaining } },
      { fullDepthImpact: fullDepth.absoluteLogPriceImpact, reducedDepthImpact: reducedDepth.absoluteLogPriceImpact }
    );

  const saveCurrentScenario = () => {
    if (savedStoreLocked) {
      setScenarioStatus("savedStoreInvalid");
      return;
    }
    const name = scenarioName.trim();
    if (!name) {
      setScenarioStatus("nameRequired");
      return;
    }
    if (name.length > MAX_SAVED_SCENARIO_NAME_LENGTH) {
      setScenarioStatus("nameTooLong");
      return;
    }
    if (savedScenarios.length >= MAX_SAVED_SCENARIOS) {
      setScenarioStatus("slotLimit");
      return;
    }
    if (savedScenarios.some((saved) => saved.name.toLocaleLowerCase("en-US") === name.toLocaleLowerCase("en-US"))) {
      setScenarioStatus("duplicateName");
      return;
    }

    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const next = [{ id, name, savedAt: new Date().toISOString(), snapshot: scenarioSnapshot() }, ...savedScenarios];
    if (storeScenarioState(next, "saved")) setScenarioName("");
  };

  const applySavedScenario = () => {
    const saved = savedScenarios.find((item) => item.id === selectedSavedId);
    if (!saved) {
      setScenarioStatus("selectSaved");
      return;
    }
    try {
      applyScenarioInputs(parseScenarioSnapshot(JSON.stringify(saved.snapshot)));
      setScenarioStatus("appliedSaved");
    } catch (error) {
      const errorStatus = error instanceof ScenarioFormatError && error.code === "unsupported-version"
        ? "savedStoreUnsupported"
        : "savedStoreInvalid";
      setScenarioStatus(errorStatus);
    }
  };

  const deleteSavedScenario = () => {
    if (savedStoreLocked) {
      setScenarioStatus("savedStoreInvalid");
      return;
    }
    if (!savedScenarios.some((item) => item.id === selectedSavedId)) {
      setScenarioStatus("selectSaved");
      return;
    }
    storeScenarioState(savedScenarios.filter((item) => item.id !== selectedSavedId), "deletedSaved");
  };

  const copyScenario = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(scenarioSnapshot(), null, 2));
      setScenarioStatus("copied");
    } catch {
      setScenarioStatus("copyFailed");
    }
  };

  const downloadScenario = () => {
    const scenario = scenarioSnapshot();
    const blob = new Blob([JSON.stringify(scenario, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `thesis-playground-${mode}-model-${MODEL_VERSION}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setScenarioStatus("downloaded");
  };

  const importScenario = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (file.size > 32 * 1024) {
      setScenarioStatus("tooLarge");
      return;
    }

    try {
      const imported = parseScenarioSnapshot(await file.text());
      applyScenarioInputs(imported);
      setScenarioStatus("imported");
    } catch (error) {
      if (error instanceof ScenarioFormatError) {
        const errorStatus: Record<ScenarioImportError, ScenarioStatus> = {
          "invalid-json": "invalidJson",
          "unsupported-version": "unsupportedVersion",
          "invalid-inputs": "invalidInputs",
        };
        setScenarioStatus(errorStatus[error.code]);
      } else {
        setScenarioStatus("invalidJson");
      }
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

  return <section id="model" className={`playground-section page-pad${presentation === "dashboard" ? " playground-section-dashboard" : ""}`}>
    {presentation === "section" && <div className="section-heading">
      <span className="section-index">02</span>
      <div>
        <p className="eyebrow">{copy.kicker}</p>
        <h2>{copy.title}</h2>
        <p className="section-intro">{copy.intro}</p>
      </div>
    </div>}

    <TickSequence locale={locale} />

    <div className="playground-shell">
      <div className="playground-topline">
        <div className="playground-tabs" role="group" aria-label={copy.title}>
          <button type="button" aria-pressed={mode === "tracking"} className={mode === "tracking" ? "playground-tab is-selected" : "playground-tab"} onClick={() => setMode("tracking")}>E0 / E1 · {copy.trackingTab}</button>
          <button type="button" aria-pressed={mode === "depth"} className={mode === "depth" ? "playground-tab is-selected" : "playground-tab"} onClick={() => setMode("depth")}>E2 · {copy.depthTab}</button>
          <button type="button" aria-pressed={mode === "stochastic"} className={mode === "stochastic" ? "playground-tab is-selected" : "playground-tab"} onClick={() => setMode("stochastic")}>ABM · {copy.stochasticTab}</button>
        </div>
        <span className="playground-version mono">{copy.model} {mode === "stochastic" ? "0.4.0" : MODEL_VERSION}</span>
      </div>

      {mode === "stochastic" ? <Suspense fallback={<p className="playground-scenario-status" role="status" aria-live="polite">{copy.stochasticLoading}</p>}><StochasticSandbox locale={locale} copy={copy} /></Suspense> : <div className="playground-grid" id="playground-panel" aria-label={mode === "tracking" ? copy.trackingTitle : copy.depthTitle}>
        <aside className="playground-controls" aria-label={copy.assumptions}>
          {mode === "tracking" ? <>
            <div className="playground-control-heading"><p className="eyebrow">{copy.trackingTab}</p><h3>{copy.trackingTitle}</h3><p>{copy.trackingIntro}</p></div>
            <label className="range-control"><span>{copy.shock}<strong>{shock >= 0 ? "+" : ""}{numberLabel(shock, 2, locale)}</strong></span><input type="range" min="-0.2" max="0.2" step="0.01" value={shock} onChange={(event) => setShock(Number(event.target.value))} /><small>{copy.shockRange}</small></label>
            <label className="range-control"><span>{copy.arbitrage}<strong>{capacity === 0 ? copy.disabled : `${numberLabel(capacity * 100, 1, locale)}%`}</strong></span><select value={capacity} onChange={(event) => setCapacity(Number(event.target.value))}><option value={0}>{copy.disabled} · 0%</option><option value={0.005}>{copy.low} · {numberLabel(0.5, 1, locale)}%</option><option value={0.03}>{copy.high} · {numberLabel(3, 0, locale)}%</option></select><small>{copy.capacityHelp}</small></label>
            <label className="range-control"><span>{copy.band}<strong>{numberLabel(band, 3, locale)}</strong></span><input type="range" min="0.001" max="0.02" step="0.001" value={band} onChange={(event) => setBand(Number(event.target.value))} /><small>{copy.bandHelp}</small></label>
            <div className="playground-control-pair">
              <label className="range-control"><span>{copy.delay}<strong>{delay}</strong></span><input type="range" min="0" max="5" step="1" value={delay} onChange={(event) => setDelay(Number(event.target.value))} /><small>{copy.ticks}</small></label>
              <label className="range-control"><span>{copy.horizon}<strong>{horizon}</strong></span><input type="range" min="5" max="40" step="1" value={horizon} onChange={(event) => setHorizon(Number(event.target.value))} /><small>{copy.ticks}</small></label>
            </div>
          </> : <>
            <div className="playground-control-heading"><p className="eyebrow">{copy.depthTab}</p><h3>{copy.depthTitle}</h3><p>{copy.depthIntro}</p></div>
            <label className="range-control"><span>{copy.sale}<strong>{numberLabel(sale, 0, locale)} x</strong></span><input type="range" min="100" max="2000" step="50" value={sale} onChange={(event) => setSale(Number(event.target.value))} /><small>{copy.saleHelp}</small></label>
            <label className="range-control"><span>{copy.remaining}<strong>{Math.round(remaining * 100)}%</strong></span><input type="range" min="0.2" max="1" step="0.05" value={remaining} onChange={(event) => setRemaining(Number(event.target.value))} /><small>{copy.remainingHelp}</small></label>
            <div className="playground-invariant"><span className="mono">x · y</span><p>{copy.withdrawalText}</p></div>
          </>}
          <div className="playground-scenario-actions">
            <input ref={scenarioFileRef} type="file" accept="application/json,.json" hidden onChange={importScenario} />
            <button className="button button-quiet" type="button" onClick={copyScenario}>{scenarioStatus === "copied" ? copy.copied : scenarioStatus === "copyFailed" ? copy.copyFailed : copy.copyScenario}</button>
            <button className="button button-quiet" type="button" onClick={downloadScenario}>{copy.downloadScenario}</button>
            <button className="button button-quiet" type="button" onClick={() => scenarioFileRef.current?.click()}>{copy.importScenario}</button>
          </div>
          <details className="playground-saved-scenarios">
            <summary><span>{copy.savedScenarios}</span><small>{savedScenarios.length} / {MAX_SAVED_SCENARIOS}</small></summary>
            <div className="playground-saved-scenarios-panel">
              <label><span>{copy.scenarioName}</span><input value={scenarioName} maxLength={MAX_SAVED_SCENARIO_NAME_LENGTH} onChange={(event) => setScenarioName(event.target.value)} /></label>
              <button className="button button-quiet" type="button" onClick={saveCurrentScenario} disabled={savedStoreLocked || !savedStoreReady}>{copy.saveScenario}</button>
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
          <p className="playground-scenario-help">{copy.scenarioInstructions}</p>
          <p className="playground-scenario-status" role="status" aria-live="polite" aria-atomic="true">{scenarioStatus === "idle" ? "" : scenarioMessages[scenarioStatus]}</p>
        </aside>

        <div className="playground-results" aria-live="polite">
          {mode === "tracking" ? <>
            <div className="playground-result-heading"><div><p className="eyebrow">E0 / E1</p><h3>{copy.trackingTitle}</h3></div><span className="playground-run-mark"><i className="status-dot" />{copy.scope}</span></div>
            <PriceLineChart points={tracking.points} band={band} locale={locale} labels={{ cex: copy.cex, dex: copy.dex, band: copy.noArbitrage, tick: copy.tick }} />
            <div className="playground-metrics">
              <div><span>{copy.maxError}</span><strong>{numberLabel(tracking.maxAbsoluteLogError, 4, locale)}</strong></div>
              <div><span>{copy.excessError}</span><strong>{numberLabel(tracking.maxExcessError, 4, locale)}</strong></div>
              <div><span>{copy.returnTick}</span><strong>{tracking.sustainedReturnTick ?? copy.noReturn}</strong></div>
            </div>
          </> : <>
            <div className="playground-result-heading"><div><p className="eyebrow">E2</p><h3>{copy.depthTitle}</h3></div><span className="playground-run-mark"><i className="status-dot" />{copy.scope}</span></div>
            <div className="depth-comparison">
              {[{ label: copy.fullDepth, result: fullDepth }, { label: copy.reducedDepth, result: reducedDepth }].map(({ label, result }) => <article className="depth-card" key={label}>
                <p>{label}</p>
                <strong>{numberLabel(result.absoluteLogPriceImpact, 4, locale)}</strong>
                <span>{copy.impact}</span>
                <div className="depth-bar-track"><i style={{ width: `${Math.min(result.absoluteLogPriceImpact / Math.max(reducedDepth.absoluteLogPriceImpact, 0.0001) * 100, 100)}%` }} /></div>
                <small>{copy.priceMove}: {numberLabel(result.percentagePriceChange * 100, 2, locale)}%</small>
              </article>)}
            </div>
            <div className="depth-note"><span className="mono">{numberLabel(sale, 0, locale)} x</span><p>{copy.assumptionsText}</p></div>
          </>}
        </div>
      </div>}

      <div className="playground-footnote"><span className="mono">{copy.config} · cex-dex-mvp {mode === "stochastic" ? "0.4.0" : MODEL_VERSION}</span><p>{mode === "stochastic" ? copy.stochasticBoundary : copy.assumptionsText}</p></div>
    </div>
  </section>;
}
