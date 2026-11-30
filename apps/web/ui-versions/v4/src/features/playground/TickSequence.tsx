import { useState } from "react";
import type { Locale } from "@tesis/content";

const copy = {
  en: {
    eyebrow: "MODEL ORDER · ONE TICK",
    title: "The reference moves first. Arbitrage acts last.",
    intro: "Select a stage to see what the model evaluates and when. This order is part of the experiment, not a claim about every exchange.",
    steps: [
      { title: "CEX shock", detail: "At tick 1 only, the centralized exchange (CEX) reference price receives the configured multiplicative shock. Later ticks hold that reference fixed." },
      { title: "Noise order", detail: "A pre-generated order arrives with 70% probability. Its side is random and its fixed 40-unit size does not depend on the pool price or depth: this is a zero-intelligence trader." },
      { title: "Trend or panic", detail: "The agent reads the pool return after the noise order. It follows a return of at least 0.001 ln, or makes one 200-unit panic sale after a return at or below −0.015 ln." },
      { title: "Liquidity provider", detail: "In the withdrawal condition, the provider withdraws 45% once when the absolute tracking error exceeds 0.02 ln. The static condition has no withdrawal." },
      { title: "Bounded arbitrage", detail: "The arbitrageur acts last, trades toward the nearest edge of the configured band, and cannot exceed the capacity fraction of the active input reserve." }
    ],
    recorded: "The end-of-tick state and metrics are recorded after action 5. The main experiment is fee-free and synthetic; its policies are specified, not calibrated to market data."
  },
  es: {
    eyebrow: "ORDEN DEL MODELO · UN TICK",
    title: "La referencia se mueve primero. El arbitraje actúa al final.",
    intro: "Selecciona una etapa para ver qué evalúa el modelo y en qué momento. Este orden pertenece al experimento; no describe todos los mercados.",
    steps: [
      { title: "Choque CEX", detail: "Solo en el tick 1, el precio de referencia del mercado centralizado (CEX) recibe el choque multiplicativo configurado. En los ticks posteriores, la referencia permanece fija." },
      { title: "Orden de ruido", detail: "Una orden generada de antemano llega con probabilidad del 70 %. Su lado es aleatorio y su tamaño fijo de 40 unidades no depende del precio ni de la profundidad: es un agente sin inteligencia estratégica." },
      { title: "Tendencia o pánico", detail: "El agente lee el retorno de la piscina después de la orden de ruido. Sigue retornos de al menos 0,001 ln o realiza una venta de pánico de 200 unidades si el retorno es menor o igual a −0,015 ln." },
      { title: "Proveedor de liquidez", detail: "En la condición con retiro, el proveedor retira una vez el 45 % cuando el error de seguimiento absoluto supera 0,02 ln. La condición estática no tiene retiro." },
      { title: "Arbitraje acotado", detail: "El arbitrajista actúa al final, opera hacia el borde más cercano de la banda configurada y no supera la fracción de capacidad de la reserva activa de entrada." }
    ],
    recorded: "El estado y las métricas del tick se registran después de la acción 5. El experimento principal es sintético y sin comisiones; sus políticas están especificadas, no calibradas con datos de mercado."
  }
} satisfies Record<Locale, {
  eyebrow: string;
  title: string;
  intro: string;
  steps: { title: string; detail: string }[];
  recorded: string;
}>;

export default function TickSequence({ locale }: { locale: Locale }) {
  const words = copy[locale];
  const [activeStep, setActiveStep] = useState(0);
  const selected = words.steps[activeStep];

  return <div className="tick-sequence">
    <div className="tick-sequence-heading">
      <p className="eyebrow">{words.eyebrow}</p>
      <h3>{words.title}</h3>
      <p>{words.intro}</p>
    </div>
    <div className="tick-sequence-steps" role="group" aria-label={words.title}>
      {words.steps.map((step, index) => <button
        key={step.title}
        type="button"
        className={activeStep === index ? "tick-step is-active" : "tick-step"}
        aria-pressed={activeStep === index}
        onClick={() => setActiveStep(index)}
      >
        <span className="tick-step-number">0{index + 1}</span>
        <strong>{step.title}</strong>
      </button>)}
    </div>
    <div className="tick-sequence-detail" aria-live="polite">
      <span className="mono">0{activeStep + 1} / 05</span>
      <p>{selected.detail}</p>
    </div>
    <p className="tick-sequence-recorded">{words.recorded}</p>
  </div>;
}
