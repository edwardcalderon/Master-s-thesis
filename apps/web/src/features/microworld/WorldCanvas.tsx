import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Locale } from "@tesis/content";
import type { MicroworldCopy } from "./copy";
import { drawMicroWorld, type ScenePalette } from "./scene";
import type { Camera, SceneTargetId, WorldSettings, WorldState } from "./types";

const initialCamera: Camera = { yaw: 0.45, pitch: 0.42, distance: 12.5 };

type Hover = { id: SceneTargetId; x: number; y: number } | null;

type Props = {
  world: WorldState;
  settings: WorldSettings;
  locale: Locale;
  copy: MicroworldCopy;
  resetKey: number;
  reducedMotion: boolean;
};

function readColor(canvas: HTMLCanvasElement, token: string, fallback: string) {
  const value = getComputedStyle(canvas).getPropertyValue(token).trim();
  return /^#[\da-f]{6}$/i.test(value) ? value : fallback;
}

function readPalette(canvas: HTMLCanvasElement): ScenePalette {
  return {
    canvas: readColor(canvas, "--canvas", "#f7f5ef"),
    panel: readColor(canvas, "--panel", "#fffdf8"),
    ink: readColor(canvas, "--ink", "#20231f"),
    muted: readColor(canvas, "--muted", "#5e655d"),
    line: readColor(canvas, "--line", "#d8d8cf"),
    lineStrong: readColor(canvas, "--line-strong", "#b9bcb1"),
    accent: readColor(canvas, "--accent", "#455f4c"),
    accentSoft: readColor(canvas, "--accent-soft", "#e9efe7"),
    yAsset: readColor(canvas, "--micro-y-color", "#4a5d74"),
    warning: readColor(canvas, "--micro-warning", "#9a5424")
  };
}

function targetCopy(id: SceneTargetId, copy: MicroworldCopy, world: WorldState, settings: WorldSettings, locale: Locale) {
  const language = locale === "es" ? "es-ES" : "en-US";
  const amount = new Intl.NumberFormat(language, { maximumFractionDigits: 0 });
  const price = new Intl.NumberFormat(language, { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  const absoluteError = new Intl.NumberFormat(language, { minimumFractionDigits: 4, maximumFractionDigits: 4 }).format(Math.abs(world.error));
  const signedError = `${world.error >= 0 ? "+" : "−"}${absoluteError}`;
  switch (id) {
    case "reserve-x": return { title: copy.reserveXTitle, body: `${amount.format(world.reserveX)} X · ${copy.reserveXBody}` };
    case "reserve-y": return { title: copy.reserveYTitle, body: `${amount.format(world.reserveY)} Y · ${copy.reserveYBody}` };
    case "invariant": return { title: copy.invariantTitle, body: `k = ${amount.format(world.reserveX * world.reserveY)} · ${copy.invariantBody}` };
    case "cex": return { title: copy.cexTitle, body: `${copy.cex} ${price.format(world.cexPrice)} · ${copy.cexBody}` };
    case "pool": return { title: copy.poolTitle, body: `${price.format(world.reserveY / world.reserveX)} · e = ${signedError} ln · ${copy.poolBody}` };
    case "noise": return { title: copy.noiseTitle, body: copy.noiseBody };
    case "trend": return { title: copy.trendTitle, body: copy.trendBody };
    case "liquidity": return { title: copy.liquidityTitle, body: copy.liquidityBody };
    case "arbitrage": return { title: copy.arbitrageTitle, body: `${copy.arbitrageBody} c = ${settings.capacity.toFixed(3)}.` };
  }
}

function clamp(value: number, low: number, high: number) {
  return Math.max(low, Math.min(high, value));
}

export default function WorldCanvas({ world, settings, locale, copy, resetKey, reducedMotion }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ pointerId: number; x: number; y: number; camera: Camera } | null>(null);
  const cameraRef = useRef<Camera>({ ...initialCamera });
  const lastInteractionRef = useRef(-Infinity);
  const targetsRef = useRef<ReturnType<typeof drawMicroWorld>>([]);
  const propsRef = useRef({ world, settings, reducedMotion });
  const [hover, setHover] = useState<Hover>(null);
  const [canvasAvailable, setCanvasAvailable] = useState<boolean | null>(null);
  const canvasAvailabilityRef = useRef<boolean | null>(null);
  const contextLostRef = useRef(false);
  const restoreCanvasFocusRef = useRef(false);
  const returnFocusToCanvasRef = useRef(false);
  const fallbackRef = useRef<HTMLElement>(null);
  const fallbackHeadingId = useId();
  propsRef.current = { world, settings, reducedMotion };

  const reportCanvasAvailability = (available: boolean) => {
    if (canvasAvailabilityRef.current === available) return;
    if (!available && typeof document !== "undefined" && document.activeElement === canvasRef.current) {
      restoreCanvasFocusRef.current = true;
    }
    if (available && typeof document !== "undefined" && restoreCanvasFocusRef.current && document.activeElement === fallbackRef.current) {
      returnFocusToCanvasRef.current = true;
    }
    canvasAvailabilityRef.current = available;
    setCanvasAvailable(available);
  };

  const paint = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (contextLostRef.current) {
      reportCanvasAvailability(false);
      return;
    }
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(bounds.width * scale);
    const pixelHeight = Math.round(bounds.height * scale);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    let context: CanvasRenderingContext2D | null;
    try {
      context = canvas.getContext("2d");
    } catch {
      reportCanvasAvailability(false);
      return;
    }
    if (!context) {
      reportCanvasAvailability(false);
      return;
    }
    reportCanvasAvailability(true);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    const { world: currentWorld, settings: currentSettings, reducedMotion: motionReduced } = propsRef.current;
    targetsRef.current = drawMicroWorld(
      context,
      bounds.width,
      bounds.height,
      currentWorld,
      currentSettings,
      cameraRef.current,
      readPalette(canvas),
      performance.now(),
      motionReduced
    );
  };

  useEffect(() => {
    cameraRef.current = { ...initialCamera };
    lastInteractionRef.current = -Infinity;
    setHover(null);
    paint();
  }, [resetKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(paint);
    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLostRef.current = true;
      reportCanvasAvailability(false);
    };
    const onContextRestored = () => {
      contextLostRef.current = false;
      reportCanvasAvailability(true);
      paint();
    };
    canvas.addEventListener("contextlost", onContextLost);
    canvas.addEventListener("contextrestored", onContextRestored);
    observer.observe(canvas);
    paint();
    return () => {
      observer.disconnect();
      canvas.removeEventListener("contextlost", onContextLost);
      canvas.removeEventListener("contextrestored", onContextRestored);
    };
  }, []);

  useEffect(() => {
    paint();
  }, [world, settings, reducedMotion]);

  useEffect(() => {
    if (canvasAvailable === false && restoreCanvasFocusRef.current) {
      fallbackRef.current?.focus();
    } else if (canvasAvailable === true && restoreCanvasFocusRef.current) {
      if (returnFocusToCanvasRef.current) canvasRef.current?.focus();
      returnFocusToCanvasRef.current = false;
      restoreCanvasFocusRef.current = false;
    }
  }, [canvasAvailable]);

  useEffect(() => {
    if (reducedMotion) return;
    let frame = 0;
    let previousFrame = 0;
    const draw = (time: number) => {
      if (time - previousFrame >= 32) {
        previousFrame = time;
        if (!dragRef.current && time - lastInteractionRef.current > 3500) cameraRef.current.yaw += 0.0009;
        paint();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      camera: { ...cameraRef.current }
    };
    setHover(null);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const drag = dragRef.current;
    if (drag && drag.pointerId === event.pointerId) {
      cameraRef.current = {
        ...drag.camera,
        yaw: drag.camera.yaw - (event.clientX - drag.x) * 0.008,
        pitch: clamp(drag.camera.pitch + (event.clientY - drag.y) * 0.005, 0.16, 0.95)
      };
      lastInteractionRef.current = performance.now();
      if (reducedMotion) paint();
      return;
    }
    if (event.pointerType === "touch") return;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const nearest = targetsRef.current
      .map((target) => ({ target, distance: Math.hypot(target.x - x, target.y - y) }))
      .filter(({ target, distance }) => distance < target.radius)
      .sort((a, b) => a.distance - b.distance)[0]?.target;
    setHover(nearest ? { id: nearest.id, x, y } : null);
  };

  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    lastInteractionRef.current = performance.now();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const onPointerLeave = () => {
    if (!dragRef.current) setHover(null);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const step = 0.12;
    if (event.key === "Home") {
      event.preventDefault();
      cameraRef.current = { ...initialCamera };
      lastInteractionRef.current = -Infinity;
      setHover(null);
      paint();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      cameraRef.current.yaw += event.key === "ArrowLeft" ? -step : step;
      lastInteractionRef.current = performance.now();
      paint();
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      cameraRef.current.pitch = clamp(cameraRef.current.pitch + (event.key === "ArrowUp" ? step : -step), 0.16, 0.95);
      lastInteractionRef.current = performance.now();
      paint();
    }
  };

  const target = hover ? targetCopy(hover.id, copy, world, settings, locale) : null;
  const tooltipX = hover ? clamp(hover.x + 14, 8, Math.max(8, (canvasRef.current?.clientWidth ?? 0) - 248)) : 0;
  const tooltipY = hover ? clamp(hover.y + 14, 8, Math.max(8, (canvasRef.current?.clientHeight ?? 0) - 112)) : 0;
  const numberLocale = locale === "es" ? "es-ES" : "en-US";
  const reserveFormat = new Intl.NumberFormat(numberLocale, { maximumFractionDigits: 0 });
  const priceFormat = new Intl.NumberFormat(numberLocale, { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  const errorFormat = new Intl.NumberFormat(numberLocale, { minimumFractionDigits: 4, maximumFractionDigits: 4, signDisplay: "always" });

  return <div className={`microworld-stage${canvasAvailable === false ? " is-fallback" : ""}`}>
    <canvas
      ref={canvasRef}
      className="microworld-canvas"
      role="img"
      aria-label={copy.canvasDescription}
      aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"
      aria-hidden={canvasAvailable === false}
      tabIndex={canvasAvailable === false ? -1 : 0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerLeave}
      onKeyDown={onKeyDown}
    />
    {canvasAvailable === false && <section ref={fallbackRef} className="microworld-canvas-fallback" role="region" aria-labelledby={fallbackHeadingId} tabIndex={-1}>
      <h3 id={fallbackHeadingId}>{copy.canvasFallbackTitle}</h3>
      <p>{copy.canvasFallbackDescription}</p>
      <dl className="microworld-fallback-state">
        <div><dt>{copy.canvasFallbackTick}</dt><dd>{reserveFormat.format(world.tick)}</dd></div>
        <div><dt>{copy.canvasFallbackReference}</dt><dd>{priceFormat.format(world.cexPrice)}</dd></div>
        <div><dt>{copy.canvasFallbackPool}</dt><dd>{priceFormat.format(world.reserveY / world.reserveX)}</dd></div>
        <div><dt>{copy.canvasFallbackError}</dt><dd>{errorFormat.format(world.error)}</dd></div>
        <div><dt>{copy.reserveXTitle}</dt><dd>{reserveFormat.format(world.reserveX)} X</dd></div>
        <div><dt>{copy.reserveYTitle}</dt><dd>{reserveFormat.format(world.reserveY)} Y</dd></div>
        <div><dt>{copy.canvasFallbackProduct}</dt><dd>{reserveFormat.format(world.reserveX * world.reserveY)}</dd></div>
      </dl>
    </section>}
    {hover && target && <div className="microworld-tooltip" style={{ left: tooltipX, top: tooltipY }} role="status">
      <strong>{target.title}</strong><span>{target.body}</span>
    </div>}
  </div>;
}
