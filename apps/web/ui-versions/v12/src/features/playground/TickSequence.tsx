import { useState } from "react";
import type { Locale } from "@tesis/content";

type Stage = {
  id: "shock" | "noise" | "trend" | "liquidity" | "arbitrage" | "record";
  title: string;
  actor: string;
  mini: string;
  reads: string;
  applies: string;
  writes: string;
  equation: string;
  detail: string;
};

const copy: Record<Locale, { eyebrow: string; title: string; intro: string; flowTitle: string; cycle: string; input: string; rule: string; output: string; selected: string; stageCount: string; recorded: string; steps: Stage[] }> = {
  en: {
    eyebrow: "THESIS SIMULATOR · ONE TICK",
    title: "Six stages, in a fixed order.",
    intro: "The diagram summarizes the within-tick sequence. Selecting a stage displays its inputs, decision rule, and resulting state changes.",
    flowTitle: "Within-tick event flow",
    cycle: "Tick 1 applies the CEX shock. Ticks 2–20 hold that reference fixed and repeat steps 2–6.",
    input: "READS",
    rule: "APPLIES",
    output: "CHANGES",
    selected: "SELECTED STAGE",
    stageCount: "OF 06",
    recorded: "Step 6 records and checks the post-arbitrage state. This is the specified synthetic experiment order, not a rule for every exchange.",
    steps: [
      {
        id: "shock", title: "CEX shock", actor: "Reference price", mini: "Exogenous input",
        reads: "Configured log shock s; tick number",
        applies: "At tick 1 only: pᶜ ← pᶜ · eˢ",
        writes: "CEX reference pᶜ; DEX reserves x, y remain fixed",
        equation: "pᶜ ← pᶜ · eˢ",
        detail: "The external reference moves first. The DEX pool has not traded yet, so its price is unchanged; the gap between pᴰ and pᶜ opens."
      },
      {
        id: "noise", title: "Noise order", actor: "Noise trader", mini: "Seeded order schedule",
        reads: "Pre-generated activity and random side",
        applies: "70% chance per tick; random side; 0.4% of the initial input reserve",
        writes: "Trader inventory, pool reserves x, y, and DEX price pᴰ",
        equation: "qₙ,requested = 0.004 · R₀(input side)",
        detail: "The order schedule is generated from the seed before each simulation, so paired scenarios share the same noise. Requested size does not respond to price or pool depth; a finite trader wallet can limit execution."
      },
      {
        id: "trend", title: "Trend or panic", actor: "Trend / panic trader", mini: "Reads post-noise return",
        reads: "DEX log return rᴰ since the previous tick",
        applies: "Panic first if rᴰ ≤ −0.015 (sell 2% of initial X once); otherwise trend if |rᴰ| ≥ 0.001 (trade 0.6% of the initial input reserve)",
        writes: "Trader inventory, pool reserves, and DEX price pᴰ",
        equation: "panic: 0.02 · X₀ once · else trend: 0.006 · R₀(input side)",
        detail: "A panic sale can occur at most once per simulation and replaces the trend order on that tick. Otherwise, the trader follows the sign of the observed return."
      },
      {
        id: "liquidity", title: "Liquidity provider", actor: "Liquidity rule", mini: "Checks tracking error",
        reads: "Absolute error |e| after noise and trend/panic",
        applies: "Withdrawal case only: if |e| > 0.02, retain 55% of both reserves once",
        writes: "Pool depth x, y and LP inventory; immediate pᴰ stays unchanged",
        equation: "(x, y) ← 0.55 · (x, y)",
        detail: "The static LP condition applies no withdrawal. The withdrawal condition applies once; proportional removal reduces depth without changing the pool's marginal price at that instant."
      },
      {
        id: "arbitrage", title: "Bounded arbitrage", actor: "Arbitrageur", mini: "Acts after other orders",
        reads: "Post-flow error e and configured band ±γ",
        applies: "If outside the band, trade toward its nearest edge, limited by c and inventory",
        writes: "Arbitrageur inventory, pool reserves, DEX price, and error e",
        equation: "|e| > γ → trade toward nearest band edge",
        detail: "Arbitrage acts last among the trading rules. It can reduce an out-of-band error, but a binding capacity or inventory limit may leave some error uncorrected."
      },
      {
        id: "record", title: "Record and check", actor: "End-of-tick state", mini: "After arbitrage",
        reads: "Final reserves, reference, inventories, and event flags",
        applies: "Record metrics; check conservation, reserve positivity, and finiteness",
        writes: "Observed state Sₜ; previous DEX price for the next return rule",
        equation: "Sₜ = (xₜ, yₜ, pᶜₜ, inventories, metrics)",
        detail: "The saved observation is post-arbitrage. Its DEX price becomes the comparison point for the next tick; the CEX shock does not repeat after tick 1."
      }
    ]
  },
  es: {
    eyebrow: "SIMULADOR DE LA TESIS · UN TICK",
    title: "Seis etapas, en un orden fijo.",
    intro: "El diagrama resume la secuencia dentro del tick. La selección de una etapa muestra sus entradas, regla de decisión y cambios de estado resultantes.",
    flowTitle: "Flujo de eventos dentro del tick",
    cycle: "El tick 1 aplica el choque CEX. En los ticks 2–20 la referencia queda fija y se repiten los pasos 2–6.",
    input: "LEE",
    rule: "APLICA",
    output: "MODIFICA",
    selected: "ETAPA SELECCIONADA",
    stageCount: "DE 06",
    recorded: "El paso 6 registra y comprueba el estado posterior al arbitraje. Este es el orden del experimento sintético especificado; no es una regla de todos los mercados.",
    steps: [
      {
        id: "shock", title: "Choque CEX", actor: "Precio de referencia", mini: "Entrada exógena",
        reads: "Choque logarítmico s configurado; número de tick",
        applies: "Solo en el tick 1: pᶜ ← pᶜ · eˢ",
        writes: "Referencia CEX pᶜ; reservas de la piscina DEX x, y sin cambio",
        equation: "pᶜ ← pᶜ · eˢ",
        detail: "La referencia externa se mueve primero. La piscina DEX aún no ha operado, así que su precio no cambia; se abre una brecha entre pᴰ y pᶜ."
      },
      {
        id: "noise", title: "Orden de ruido", actor: "Agente de ruido", mini: "Orden pregenerada",
        reads: "Actividad y lado generados de antemano",
        applies: "70% por tick; lado aleatorio; 0,4% de la reserva inicial de entrada",
        writes: "Inventario del agente, reservas x, y y precio DEX pᴰ",
        equation: "qₙ solicitado = 0,004 · R₀(lado de entrada)",
        detail: "El calendario de órdenes se genera a partir de la semilla antes de cada simulación, por lo que los escenarios pareados comparten el mismo flujo de ruido. El tamaño solicitado no responde al precio ni a la profundidad; la billetera finita del agente puede limitar la ejecución."
      },
      {
        id: "trend", title: "Tendencia o pánico", actor: "Agente de tendencia / pánico", mini: "Lee el retorno posruido",
        reads: "Retorno logarítmico DEX rᴰ desde el tick anterior",
        applies: "Primero pánico si rᴰ ≤ −0,015 (vende 2% de X inicial una vez); si no, tendencia si |rᴰ| ≥ 0,001 (opera 0,6% de la reserva inicial de entrada)",
        writes: "Inventario del agente, reservas y precio DEX pᴰ",
        equation: "pánico: 0,02 · X₀ una vez · si no: 0,006 · R₀(lado de entrada)",
        detail: "La venta de pánico puede ocurrir una sola vez por simulación y reemplaza la orden de tendencia en ese tick. En los demás casos, el agente sigue el signo del retorno observado."
      },
      {
        id: "liquidity", title: "Proveedor de liquidez", actor: "Regla de liquidez", mini: "Evalúa el error",
        reads: "Error absoluto |e| después del flujo de órdenes",
        applies: "Solo con retiro: si |e| > 0,02, conserva una vez el 55% de ambas reservas",
        writes: "Profundidad x, y e inventario del proveedor; pᴰ no cambia al instante",
        equation: "(x, y) ← 0,55 · (x, y)",
        detail: "La condición de LP estática no aplica retiros. La condición con retiro actúa una sola vez; el retiro proporcional reduce la profundidad sin cambiar en ese instante el precio marginal de la piscina."
      },
      {
        id: "arbitrage", title: "Arbitraje acotado", actor: "Arbitrajista", mini: "Actúa tras las órdenes",
        reads: "Error posflujo e y banda configurada ±γ",
        applies: "Si sale de la banda, opera hacia el borde más cercano; limitado por c e inventario",
        writes: "Inventario del arbitrajista, reservas, precio DEX y error e",
        equation: "|e| > γ → opera hacia el borde más cercano",
        detail: "El arbitraje actúa al final de las reglas de negociación. Puede reducir un error fuera de banda, pero un límite vinculante de capacidad o inventario puede impedir corregirlo por completo."
      },
      {
        id: "record", title: "Registrar y comprobar", actor: "Estado de fin de tick", mini: "Después del arbitraje",
        reads: "Reservas finales, referencia, inventarios y banderas de eventos",
        applies: "Registra métricas; comprueba conservación, positividad y finitud",
        writes: "Estado observado Sₜ; precio DEX previo para el siguiente retorno",
        equation: "Sₜ = (xₜ, yₜ, pᶜₜ, inventarios, métricas)",
        detail: "La observación guardada es posterior al arbitraje. Su precio DEX sirve de referencia para el siguiente tick; el choque CEX no se repite después del tick 1."
      }
    ]
  }
};

export default function TickSequence({ locale }: { locale: Locale }) {
  const words = copy[locale];
  const [activeStep, setActiveStep] = useState(0);
  const selected = words.steps[activeStep];

  return <div className="tick-sequence" data-active-step={activeStep + 1}>
    <div className="tick-sequence-heading">
      <p className="eyebrow">{words.eyebrow}</p>
      <h3>{words.title}</h3>
      <p>{words.intro}</p>
    </div>
    <div className="tick-flow-heading"><h4>{words.flowTitle}</h4><span className="mono">01 → 06</span></div>
    <ol className="tick-flow" aria-label={words.flowTitle}>
      {words.steps.map((step, index) => {
        const status = index === activeStep ? "selected" : index < activeStep ? "prior" : "next";
        return <li className={`tick-flow-stage is-${status}`} key={step.id}>
          <button
            type="button"
            className="tick-flow-select"
            aria-pressed={activeStep === index}
            aria-current={activeStep === index ? "step" : undefined}
            aria-controls="tick-flow-focus"
            onClick={() => setActiveStep(index)}
          >
            <span className="tick-flow-stage-index">0{index + 1}</span>
            <strong>{step.title}</strong>
            <span className="tick-flow-actor">{step.actor}</span>
            <small>{step.mini}</small>
          </button>
        </li>;
      })}
    </ol>

    <div id="tick-flow-focus" className="tick-flow-focus" key={selected.id} aria-live="polite" aria-atomic="true">
      <div className="tick-flow-focus-heading">
        <span className="mono">{words.selected} · 0{activeStep + 1} {words.stageCount}</span>
        <h4>{selected.title}</h4>
        <p>{selected.detail}</p>
      </div>
      <StageDiagram stageId={selected.id} locale={locale} />
      <div className="tick-flow-transform" aria-label={`${words.input}: ${selected.reads}; ${words.rule}: ${selected.applies}; ${words.output}: ${selected.writes}`}>
        <div className="tick-flow-transform-cell is-input"><span>{words.input}</span><strong>{selected.reads}</strong></div>
        <span className="tick-flow-arrow" aria-hidden="true">→</span>
        <div className="tick-flow-transform-cell is-rule"><span>{words.rule}</span><strong>{selected.applies}</strong></div>
        <span className="tick-flow-arrow" aria-hidden="true">→</span>
        <div className="tick-flow-transform-cell is-output"><span>{words.output}</span><strong>{selected.writes}</strong></div>
      </div>
      <code className="tick-flow-equation">{selected.equation}</code>
    </div>
    <p className="tick-sequence-cycle"><span className="mono">t → t+1</span>{words.cycle}</p>
    <p className="tick-sequence-recorded">{words.recorded}</p>
  </div>;
}

function StageDiagram({ stageId, locale }: { stageId: Stage["id"]; locale: Locale }) {
  const labels = locale === "es"
    ? { gap: "brecha e", schedule: "orden con semilla", buySell: "compra / venta", reserves: "reservas DEX", panic: "pánico · una vez", trend: "tendencia · signo(rᴰ)", check: "evalúa |e|", fixed: "0,55 · pᴰ fijo", capacity: "capacidad + inventario", state: "estado Sₜ", checks: "comprobar", next: "t + 1" }
    : { gap: "e opens", schedule: "seeded schedule", buySell: "buy / sell", reserves: "DEX reserves", panic: "panic · once", trend: "trend · sign(rᴰ)", check: "check |e|", fixed: "0.55 · pᴰ fixed", capacity: "capacity + inventory", state: "post-arbitrage Sₜ", checks: "checks", next: "t + 1" };
  return <div className={`tick-stage-diagram is-${stageId}`} aria-hidden="true">
    <svg viewBox="0 0 520 96" role="presentation">
      <path className="diagram-rail" d="M22 48H498" />
      {stageId === "shock" && <>
        <path className="diagram-main" d="M70 26H245l18 0" />
        <path className="diagram-stable" d="M70 70H316" />
        <circle className="diagram-node" cx="70" cy="26" r="7" />
        <circle className="diagram-node is-quiet" cx="70" cy="70" r="7" />
        <path className="diagram-arrow" d="m255 19 12 7-12 7" />
        <path className="diagram-gap" d="M325 27v42m-7-34 7-8 7 8m-14 26 7 8 7-8" />
        <text x="42" y="14">CEX · pᶜ</text><text x="42" y="92">DEX · pᴰ</text><text x="344" y="53">{labels.gap}</text>
      </>}
      {stageId === "noise" && <>
        <rect className="diagram-box" x="30" y="29" width="116" height="38" />
        <text x="88" y="53" textAnchor="middle">{labels.schedule}</text>
        <path className="diagram-arrow" d="m154 41 13 7-13 7m0-14v14" />
        <circle className="diagram-node" cx="205" cy="34" r="7" /><circle className="diagram-node" cx="205" cy="62" r="7" />
        <path className="diagram-main" d="M214 34h80m-80 28h80" />
        <rect className="diagram-box is-accent" x="310" y="23" width="125" height="50" />
        <text x="372" y="44" textAnchor="middle">{labels.buySell}</text><text x="372" y="61" textAnchor="middle">{labels.reserves}</text>
      </>}
      {stageId === "trend" && <>
        <rect className="diagram-box" x="25" y="29" width="100" height="38" />
        <text x="75" y="53" textAnchor="middle">return rᴰ</text>
        <path className="diagram-main" d="M128 48h57" />
        <path className="diagram-diamond" d="m205 28 20 20-20 20-20-20z" />
        <path className="diagram-branch" d="M225 40h70V25h45M225 56h70v15h45" />
        <rect className="diagram-box is-accent" x="350" y="12" width="124" height="26" />
        <rect className="diagram-box" x="350" y="58" width="124" height="26" />
        <text x="412" y="30" textAnchor="middle">{labels.panic}</text><text x="412" y="76" textAnchor="middle">{labels.trend}</text>
      </>}
      {stageId === "liquidity" && <>
        <rect className="diagram-box" x="28" y="29" width="114" height="38" />
        <text x="85" y="53" textAnchor="middle">{labels.check}</text>
        <path className="diagram-main" d="M146 48h56" />
        <path className="diagram-diamond" d="m222 28 20 20-20 20-20-20z" />
        <path className="diagram-arrow" d="m248 41 18 7-18 7" />
        <rect className="diagram-bar is-before" x="286" y="20" width="154" height="18" />
        <rect className="diagram-bar is-after" x="286" y="58" width="154" height="18" />
        <text x="454" y="34">x, y</text><text x="388" y="73">{labels.fixed}</text>
      </>}
      {stageId === "arbitrage" && <>
        <path className="diagram-band-fill" d="M183 19h154v58H183z" />
        <path className="diagram-band" d="M183 19v58m154-58v58" />
        <path className="diagram-main" d="M52 48h115m180 0h118" />
        <circle className="diagram-node is-error" cx="91" cy="48" r="8" />
        <circle className="diagram-node" cx="246" cy="48" r="7" />
        <path className="diagram-arrow" d="m157 41 13 7-13 7" />
        <path className="diagram-dash" d="M91 48h155" />
        <text x="184" y="13">−γ</text><text x="326" y="13">+γ</text><text x="373" y="71">{labels.capacity}</text>
      </>}
      {stageId === "record" && <>
        <rect className="diagram-box" x="34" y="25" width="134" height="46" />
        <text x="101" y="53" textAnchor="middle">{labels.state}</text>
        <path className="diagram-main" d="M172 48h66" />
        <path className="diagram-arrow" d="m230 41 13 7-13 7" />
        <rect className="diagram-box is-accent" x="258" y="25" width="104" height="46" />
        <path className="diagram-check" d="m282 48 9 9 18-21" />
        <text x="337" y="53" textAnchor="middle">{labels.checks}</text>
        <path className="diagram-main" d="M366 48h55" />
        <path className="diagram-arrow" d="m413 41 13 7-13 7" />
        <rect className="diagram-box" x="438" y="25" width="65" height="46" />
        <text x="470" y="53" textAnchor="middle">{labels.next}</text>
      </>}
    </svg>
  </div>;
}
