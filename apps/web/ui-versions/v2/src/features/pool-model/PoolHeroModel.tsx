import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Locale } from "@tesis/content";
import PoolModelScene from "./PoolModelScene";
import { initialPoolModelState, type Camera, type PoolModelState } from "./types";

const copy = {
  en: {
    label: "Initial state · schematic",
    title: "A constant-product pool",
    keyboard: "Interactive pool model. Drag to rotate or focus this view and use the arrow keys. Press Home to reset.",
    instructions: "Drag to orbit · arrow keys to rotate",
    reset: "Reset view",
    reserves: "Initial reserves",
    price: "Pool price y / x",
    product: "Reserve product x · y",
    market: "CEX reference",
    units: "units of each asset",
    note: "Schematic only · not a live market feed or a simulation result"
  },
  es: {
    label: "Estado inicial · esquema",
    title: "Una piscina de producto constante",
    keyboard: "Modelo interactivo de la piscina. Arrastra para girarlo o enfoca esta vista y usa las flechas. Pulsa Inicio para restablecer.",
    instructions: "Arrastra para orbitar · usa las flechas para girar",
    reset: "Restablecer vista",
    reserves: "Reservas iniciales",
    price: "Precio de la piscina y / x",
    product: "Producto de reservas x · y",
    market: "Referencia CEX",
    units: "unidades de cada activo",
    note: "Solo esquema · no es un flujo de mercado ni un resultado de simulación"
  }
} satisfies Record<Locale, Record<string, string>>;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export default function PoolHeroModel({ locale, state = initialPoolModelState }: { locale: Locale; state?: PoolModelState }) {
  const words = copy[locale];
  const [camera, setCamera] = useState<Camera>({ yaw: 0.62, pitch: 0.34 });
  const drag = useRef<{ pointerId: number; x: number; y: number; camera: Camera } | null>(null);
  const language = locale === "es" ? "es-ES" : "en-US";
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
  const price = new Intl.NumberFormat(language, { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  const reserveX = number.format(state.reserveX);
  const reserveY = number.format(state.reserveY);
  const poolPrice = price.format(state.reserveY / state.reserveX);
  const referencePrice = price.format(state.referencePrice);
  const reserveProduct = number.format(state.reserveX * state.reserveY);
  const description = locale === "es"
    ? `Vista 3D interactiva de una piscina de producto constante. Reservas iniciales: ${reserveX} X y ${reserveY} Y. El precio de la piscina es ${poolPrice}; la referencia externa es ${referencePrice}.`
    : `Interactive 3D view of a constant-product pool. Initial reserves: ${reserveX} X and ${reserveY} Y. The pool price is ${poolPrice}; the external reference is ${referencePrice}.`;

  const reset = () => setCamera({ yaw: 0.62, pitch: 0.34 });

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, camera };
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const start = drag.current;
    if (!start || start.pointerId !== event.pointerId) return;
    setCamera({
      yaw: start.camera.yaw + (event.clientX - start.x) / 150,
      pitch: clamp(start.camera.pitch + (start.y - event.clientY) / 180, -0.25, 1.15)
    });
  };

  const onPointerUp = (event: PointerEvent<SVGSVGElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = 0.12;
    if (event.key === "Home") {
      event.preventDefault();
      reset();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      setCamera((value) => ({ ...value, yaw: value.yaw + (event.key === "ArrowLeft" ? -step : step) }));
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      setCamera((value) => ({ ...value, pitch: clamp(value.pitch + (event.key === "ArrowUp" ? step : -step), -0.25, 1.15) }));
    }
  };

  return <figure className="pool-hero-model" aria-labelledby="pool-model-title">
    <figcaption className="pool-model-heading">
      <strong id="pool-model-title">{words.title}</strong>
      <span>{words.label}</span>
    </figcaption>
    <div className="pool-model-stage">
      <div className="pool-model-controls" aria-label={words.keyboard} role="group">
        <span className="pool-model-cube-mark" aria-hidden="true">x·y</span>
        <button type="button" onClick={reset}>{words.reset}</button>
      </div>
      <div className="pool-model-interaction" tabIndex={0} role="group" aria-label={words.keyboard} onKeyDown={onKeyDown}>
        <PoolModelScene camera={camera} state={state} description={description} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} />
      </div>
    </div>
    <div className="pool-model-data">
      <div><span>{words.reserves}</span><strong>{reserveX} X · {reserveY} Y</strong><small>{words.units}</small></div>
      <div><span>{words.price}</span><strong>{poolPrice}</strong></div>
      <div><span>{words.market}</span><strong>{referencePrice}</strong></div>
      <div><span>{words.product}</span><strong>{reserveProduct}</strong></div>
    </div>
    <div className="pool-model-foot">
      <p>{words.note}</p>
      <span className="pool-model-instructions">{words.instructions}</span>
    </div>
  </figure>;
}
