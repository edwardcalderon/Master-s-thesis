import { useEffect, useRef, useState } from "react";
import type { Locale } from "@tesis/content";
import HybridEvidence from "../playground/HybridEvidence";
import MicroworldDisplay from "../microworld/MicroworldDisplay";
import { DEFAULT_WORLD_SETTINGS } from "../microworld/simulation";
import type { WorldSettings } from "../microworld/types";

type Example = "a" | "b";

const copy = {
  en: {
    kicker: "INTERACTIVE EXAMPLE",
    titleA: "One-time withdrawal and tracking persistence",
    titleB: "Held-out comparison of reduced maps",
    scopeA: "The loop uses the controls shown below. By default, it starts with x = y = 5,000 and withdraws 45% once when |e| exceeds 0.02 after a fixed −0.05 ln CEX shock. The browser model is illustrative; its repeated dynamics are not thesis results.",
    scopeB: "The interactive comparison uses the held-out results loaded by this website. The metric loop changes the outcome shown in the chart; recursive predictions use the realized future CEX path and are not real-time forecasts.",
    params: ["Arbitrage capacity c", "Initial reserves", "Withdrawal rule", "Panic agent", "Arbitrage cap", "Withdrawal trigger", "Loop shock"],
    withdrawalOn: "45% once",
    withdrawalOff: "Off",
    panicOn: "On",
    panicOff: "Off",
    fixedCap: "Fixed",
    proportionalCap: "Proportional",
    close: "Close example",
  },
  es: {
    kicker: "EJEMPLO INTERACTIVO",
    titleA: "Retiro único y persistencia del seguimiento",
    titleB: "Comparación reservada de mapas reducidos",
    scopeA: "El ciclo usa los controles que se muestran abajo. Por defecto, parte de x = y = 5 000 y retira una vez el 45 % cuando |e| supera 0,02 tras un choque CEX fijo de −0,05 ln. El modelo del navegador es ilustrativo; sus dinámicas repetidas no son resultados de la tesis.",
    scopeB: "La comparación interactiva usa los resultados reservados cargados por este sitio. El ciclo cambia la métrica del gráfico; las predicciones recursivas reciben la trayectoria futura realizada del CEX y no son pronósticos en tiempo real.",
    params: ["Capacidad de arbitraje c", "Reservas iniciales", "Regla de retiro", "Agente de pánico", "Tope de arbitraje", "Umbral de retiro", "Choque del ciclo"],
    withdrawalOn: "45 % una vez",
    withdrawalOff: "Desactivado",
    panicOn: "Activado",
    panicOff: "Desactivado",
    fixedCap: "Fijo",
    proportionalCap: "Proporcional",
    close: "Cerrar ejemplo",
  },
} satisfies Record<Locale, {
  kicker: string;
  titleA: string;
  titleB: string;
  scopeA: string;
  scopeB: string;
  params: string[];
  withdrawalOn: string;
  withdrawalOff: string;
  panicOn: string;
  panicOff: string;
  fixedCap: string;
  proportionalCap: string;
  close: string;
}>;

export default function QuestionExampleModal({ locale, example, onClose }: { locale: Locale; example: Example; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [playbackSettings, setPlaybackSettings] = useState<WorldSettings>(() => ({ ...DEFAULT_WORLD_SETTINGS, depth: 0.5, panic: false }));
  const t = copy[locale];
  const close = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
    onClose();
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      closeButtonRef.current?.focus();
    }
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  const isA = example === "a";
  const title = isA ? t.titleA : t.titleB;
  const language = locale === "es" ? "es-ES" : "en-US";
  const reserve = new Intl.NumberFormat(language, { maximumFractionDigits: 0 }).format(10_000 * playbackSettings.depth);
  const capacity = new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(playbackSettings.capacity * 100);
  const values = [
    `${capacity}%`,
    `x = y = ${reserve}`,
    playbackSettings.withdrawal ? t.withdrawalOn : t.withdrawalOff,
    playbackSettings.panic ? t.panicOn : t.panicOff,
    playbackSettings.fixedCap ? t.fixedCap : t.proportionalCap,
    "|e| > 0.02 ln",
    "−0.05 ln",
  ];
  return <dialog ref={dialogRef} className="question-example-dialog" aria-labelledby="question-example-dialog-title" onCancel={(event) => { event.preventDefault(); close(); }} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
    <div className="question-example-dialog-shell">
      <header className="question-example-dialog-header">
        <div><span className="mono">{t.kicker} · {isA ? "A" : "B"}</span><h2 id="question-example-dialog-title">{title}</h2></div>
        <button ref={closeButtonRef} type="button" className="question-example-dialog-close" onClick={close} aria-label={t.close}>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
      </header>

      <p className="question-example-dialog-scope">{isA ? t.scopeA : t.scopeB}</p>

      {isA ? <>
        <dl className="question-example-parameters">
          {t.params.map((label, index) => <div key={label}><dt>{label}</dt><dd>{values[index]}</dd></div>)}
        </dl>
        <MicroworldDisplay locale={locale} scenarioPlayback onSettingsChange={setPlaybackSettings} />
      </> : <>
        <HybridEvidence locale={locale} playbackControls />
      </>}
    </div>
  </dialog>;
}
