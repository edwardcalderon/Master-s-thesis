import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@tesis/content";
import { microworldCopy, type MicroworldCopy } from "./copy";
import { createWorld, DEFAULT_WORLD_SETTINGS, isCapacity, isDepthFactor, PRICE_BAND_LOG, requestShock, stepWorld } from "./simulation";
import type { Capacity, DepthFactor, PropositionState, WorldEvent, WorldSettings, WorldState } from "./types";
import WorldCanvas from "./WorldCanvas";

function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reducedMotion;
}

function statusText(status: PropositionState, copy: MicroworldCopy) {
  switch (status) {
    case "shock": return { long: copy.statusShock, short: copy.shortShock, className: "shock" };
    case "guaranteed": return { long: copy.statusGuaranteed, short: copy.shortGuaranteed, className: "guaranteed" };
    case "no-guarantee": return { long: copy.statusNoGuarantee, short: copy.shortNoGuarantee, className: "uncertain" };
    case "forced-exit": return { long: copy.statusForced, short: copy.shortForced, className: "forced" };
    default: return { long: copy.statusIdle, short: copy.shortIdle, className: "idle" };
  }
}

function eventText(event: WorldEvent, copy: MicroworldCopy) {
  switch (event) {
    case "shock": return copy.eventShock;
    case "noise": return copy.eventNoise;
    case "trend": return copy.eventTrend;
    case "panic": return copy.eventPanic;
    case "withdrawal": return copy.eventWithdrawal;
    case "redeposit": return copy.eventRedeposit;
    case "arbitrage": return copy.eventArbitrage;
    case "return": return copy.eventReturn;
    default: return copy.waiting;
  }
}

function formatError(value: number, locale: Locale) {
  const number = new Intl.NumberFormat(locale === "es" ? "es-ES" : "en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  return `${value >= 0 ? "+" : "−"}${number.format(Math.abs(value))}`;
}

function ErrorSparkline({ world, locale, wideLabel, compactLabel }: { world: WorldState; locale: Locale; wideLabel: string; compactLabel: string }) {
  const language = locale === "es" ? "es-ES" : "en-US";
  const height = 72;
  const width = 760;
  const marginX = 14;
  const centerY = 44;
  const maxAbs = Math.max(0.02, ...world.history.map((point) => Math.abs(point.error))) * 1.08;
  const yScale = 24 / maxAbs;
  const xAt = (index: number) => marginX + index / Math.max(world.history.length - 1, 1) * (width - marginX * 2);
  const yAt = (error: number) => centerY - error * yScale;
  const points = world.history.map((point, index) => `${xAt(index).toFixed(2)},${yAt(point.error).toFixed(2)}`).join(" ");
  const bandHeight = Math.max(2, PRICE_BAND_LOG * yScale * 2);
  const axisMax = new Intl.NumberFormat(language, { maximumFractionDigits: 3 }).format(maxAbs);

  return <div className="microworld-history">
    <div className="microworld-history-label"><span className="microworld-history-wide-label">{wideLabel}</span><span className="microworld-history-compact-label">{compactLabel}</span><span>±{axisMax}</span></div>
    <svg className="microworld-history-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${wideLabel}. ${world.history.length} points through tick ${world.tick}.`}>
      <rect x={marginX} y={centerY - bandHeight / 2} width={width - marginX * 2} height={bandHeight} fill="var(--accent-soft)" opacity=".8" />
      <line x1={marginX} x2={width - marginX} y1={centerY} y2={centerY} stroke="var(--line-strong)" strokeWidth="1" />
      {world.history.length > 1 && <polyline points={points} fill="none" stroke="var(--ink)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />}
      {world.history.map((point, index) => point.outsideBand && <circle key={point.tick} cx={xAt(index)} cy={yAt(point.error)} r="2.8" fill="var(--micro-warning)" />)}
      {world.history.length > 0 && <circle cx={xAt(world.history.length - 1)} cy={yAt(world.history[world.history.length - 1].error)} r="3.2" fill="var(--accent)" />}
    </svg>
  </div>;
}

function PriceHud({ world, locale, copy }: { world: WorldState; locale: Locale; copy: MicroworldCopy }) {
  const language = locale === "es" ? "es-ES" : "en-US";
  const price = new Intl.NumberFormat(language, { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  const pool = world.reserveY / world.reserveX;
  const errorClass = Math.abs(world.error) <= PRICE_BAND_LOG ? "is-in-band" : "is-out-of-band";
  return <div className="microworld-price-hud" aria-label={copy.canvasDescription}>
    <span>{copy.cex}</span><strong>{price.format(world.cexPrice)}</strong>
    <span>{copy.pool}</span><strong>{price.format(pool)}</strong>
    <span>{copy.error}</span><strong className={errorClass}>{formatError(world.error, locale)}</strong>
    <span className="microworld-invariant-label">{copy.invariant}</span><strong className="microworld-invariant-value">{Math.round(world.reserveX * world.reserveY / 1000).toLocaleString(language)}k</strong>
  </div>;
}

function PropositionCard({ world, copy, mobile = false }: { world: WorldState; copy: MicroworldCopy; mobile?: boolean }) {
  const status = statusText(world.propositionState, copy);
  const width = Math.min(100, Math.max(0, world.ratio / 3 * 100));
  if (mobile) {
    return <div className={`microworld-proposition-mobile is-${status.className}`}>
      <span>{copy.ratio} <strong>{world.ratio.toFixed(2)}</strong></span>
      <strong className="microworld-status-short">{status.short}</strong>
    </div>;
  }
  return <div className={`microworld-proposition-card is-${status.className}`} aria-label={copy.proposition}>
    <span>{copy.proposition}</span>
    <strong className="microworld-ratio-large">{copy.ratio} {world.ratio.toFixed(2)}</strong>
    <div className="microworld-ratio-track" role="progressbar" aria-label={copy.ratio} aria-valuemin={0} aria-valuemax={3} aria-valuenow={Math.min(world.ratio, 3)}>
      <i style={{ width: `${width}%` }} />
      <b aria-hidden="true" />
    </div>
    <strong className="microworld-status-long">{status.long}</strong>
    <small>{copy.departures}: {world.departures}</small>
  </div>;
}

export default function MicroworldDisplay({ locale }: { locale: Locale }) {
  const copy = microworldCopy[locale];
  const reducedMotion = useReducedMotion();
  const [settings, setSettings] = useState<WorldSettings>(() => ({ ...DEFAULT_WORLD_SETTINGS }));
  const [world, setWorld] = useState<WorldState>(() => createWorld(DEFAULT_WORLD_SETTINGS.depth));
  const [running, setRunning] = useState(() => !(typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches));
  const [cameraResetKey, setCameraResetKey] = useState(0);

  useEffect(() => {
    if (reducedMotion) setRunning(false);
  }, [reducedMotion]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setWorld((current) => stepWorld(current, settings)), 700);
    return () => window.clearInterval(timer);
  }, [running, settings]);

  const language = locale === "es" ? "es-ES" : "en-US";
  const priceFormat = useMemo(() => new Intl.NumberFormat(language, { minimumFractionDigits: 4, maximumFractionDigits: 4 }), [language]);
  const event = eventText(world.lastEvent, copy);
  const liveLabel = running ? copy.live : copy.paused;

  const changeCapacity = (value: number) => {
    if (!isCapacity(value)) return;
    setSettings((current) => ({ ...current, capacity: value }));
  };
  const changeDepth = (value: number) => {
    if (!isDepthFactor(value)) return;
    setSettings((current) => ({ ...current, depth: value }));
    setWorld(createWorld(value));
  };
  const toggleSetting = (key: "withdrawal" | "panic" | "fixedCap") => {
    setSettings((current) => ({ ...current, [key]: !current[key] }));
  };
  const applyShock = () => {
    setWorld((current) => {
      const requested = requestShock(current);
      return running ? requested : stepWorld(requested, settings);
    });
  };

  const poolPrice = world.reserveY / world.reserveX;
  const bandStatus = statusText(world.propositionState, copy);

  return <section className="microworld-widget" aria-label={copy.live}>
    <div className="microworld-topline">
      <span className={`microworld-live-label ${running ? "is-running" : "is-paused"}`}><i aria-hidden="true" />{liveLabel}</span>
      <span className="microworld-tick">{copy.tick} {world.tick} · {event}</span>
    </div>

    <div className="microworld-viewport">
      <WorldCanvas world={world} settings={settings} locale={locale} copy={copy} resetKey={cameraResetKey} reducedMotion={reducedMotion} />
      <PriceHud world={world} locale={locale} copy={copy} />
      <PropositionCard world={world} copy={copy} />
      <span className="microworld-orbit-hint">{copy.orbit}</span>
    </div>

    <div className="microworld-agent-key" role="list" aria-label={copy.agentsHeading}>
      <span className="microworld-agent-key-item agent-noise" role="listitem"><i aria-hidden="true" />{copy.agentNoiseLabel}</span>
      <span className="microworld-agent-key-item agent-trend" role="listitem"><i aria-hidden="true" />{copy.agentTrendLabel}</span>
      <span className="microworld-agent-key-item agent-liquidity" role="listitem"><i aria-hidden="true" />{copy.agentLiquidityLabel}</span>
      <span className="microworld-agent-key-item agent-arbitrage" role="listitem"><i aria-hidden="true" />{copy.agentArbitrageLabel}</span>
    </div>

    <ErrorSparkline world={world} locale={locale} wideLabel={copy.chartLabel} compactLabel={copy.chartShortLabel} />
    <PropositionCard world={world} copy={copy} mobile />

    <div className="microworld-controls">
      <div className="microworld-parameter-row">
        <div className="microworld-button-group" role="group" aria-label={copy.capacityLabel}>
          <span className="microworld-control-symbol" aria-hidden="true">c</span>
          {([0.005, 0.03, 0.1] as const).map((value: Capacity) => <button key={value} type="button" aria-pressed={settings.capacity === value} onClick={() => changeCapacity(value)}>{String(value)}</button>)}
        </div>
        <div className="microworld-button-group" role="group" aria-label={copy.depthLabel}>
          <span className="microworld-control-symbol" aria-hidden="true">κ</span>
          {([0.5, 1, 2] as const).map((value: DepthFactor) => <button key={value} type="button" aria-pressed={settings.depth === value} onClick={() => changeDepth(value)}>{String(value)}</button>)}
        </div>
        <div className="microworld-mode-group" role="group" aria-label={locale === "es" ? "Escenarios" : "Scenarios"}>
          <button type="button" aria-pressed={settings.withdrawal} onClick={() => toggleSetting("withdrawal")}>{copy.withdrawal}</button>
          <button type="button" aria-pressed={settings.panic} onClick={() => toggleSetting("panic")}>{copy.panic}</button>
          <button type="button" aria-pressed={settings.fixedCap} onClick={() => toggleSetting("fixedCap")}>{copy.fixedCap}</button>
        </div>
      </div>

      <div className="microworld-action-row">
        <span className="microworld-current-prices" aria-label={`${copy.cex} ${priceFormat.format(world.cexPrice)}, ${copy.pool} ${priceFormat.format(poolPrice)}`}>
          {copy.cex} {priceFormat.format(world.cexPrice)} · {copy.pool} {priceFormat.format(poolPrice)}
        </span>
        <div className="microworld-action-buttons">
          <button className="microworld-shock-button" type="button" onClick={applyShock}>{copy.shockButton}</button>
          <button type="button" onClick={() => setRunning((value) => !value)} aria-pressed={!running}>{running ? copy.pause : copy.play}</button>
          <button className="microworld-reset-button" type="button" onClick={() => setCameraResetKey((value) => value + 1)} aria-label={copy.resetView} title={copy.resetView}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
          </button>
        </div>
      </div>
    </div>

    <p className="microworld-footnote"><span className={`microworld-footnote-status is-${bandStatus.className}`} aria-hidden="true" />{copy.note}</p>
  </section>;
}
