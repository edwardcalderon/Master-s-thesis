import { useId } from "react";
import type { Locale } from "@tesis/content";

export type StoryboardStageId = "shock" | "noise" | "trend" | "liquidity" | "arbitrage" | "record";

const copy: Record<Locale, {
  title: string;
  description: string;
  reference: string;
  pool: string;
  reserves: string;
  band: string;
  legend: string;
  noise: string;
  trend: string;
  provider: string;
  arbitrage: string;
  stages: Record<StoryboardStageId, { label: string; caption: string; detail: string }>;
}> = {
  en: {
    title: "System storyboard · shared model state",
    description: "Isometric diagram of the CEX reference, DEX pool reserves, agent order flow, and bounded arbitrage. The selected stage is highlighted.",
    reference: "CEX reference",
    pool: "DEX pool",
    reserves: "x · y reserves",
    band: "no-arbitrage band",
    legend: "The ring marks the external reference; glass tanks show X/Y reserves; the highlighted path marks the selected rule.",
    noise: "Noise",
    trend: "Trend / panic",
    provider: "Liquidity",
    arbitrage: "Arbitrage",
    stages: {
      shock: { label: "01 · Reference shock", caption: "External input", detail: "CEX moves first; pool reserves hold." },
      noise: { label: "02 · Seeded order", caption: "Noise trader", detail: "A buy or sell changes x, y, and pᴰ." },
      trend: { label: "03 · Return response", caption: "Trend / panic", detail: "The agent reads the post-noise return." },
      liquidity: { label: "04 · Depth rule", caption: "Liquidity provider", detail: "A threshold withdrawal scales both reserves." },
      arbitrage: { label: "05 · Bounded correction", caption: "Arbitrageur", detail: "Capacity limits movement toward the band." },
      record: { label: "06 · Recorded state", caption: "After arbitrage", detail: "Metrics and state checks close the tick." }
    }
  },
  es: {
    title: "Storyboard del sistema · estado compartido del modelo",
    description: "Diagrama isométrico de la referencia CEX, las reservas de la piscina DEX, el flujo de órdenes de los agentes y el arbitraje acotado. La etapa seleccionada aparece resaltada.",
    reference: "Referencia CEX",
    pool: "Piscina DEX",
    reserves: "reservas x · y",
    band: "banda sin arbitraje",
    legend: "El anillo marca la referencia externa; los tanques muestran las reservas X/Y; la trayectoria resaltada corresponde a la regla seleccionada.",
    noise: "Ruido",
    trend: "Tendencia / pánico",
    provider: "Liquidez",
    arbitrage: "Arbitraje",
    stages: {
      shock: { label: "01 · Choque de referencia", caption: "Entrada externa", detail: "El CEX se mueve primero; las reservas no cambian." },
      noise: { label: "02 · Orden con semilla", caption: "Agente de ruido", detail: "Una compra o venta modifica x, y y pᴰ." },
      trend: { label: "03 · Respuesta al retorno", caption: "Tendencia / pánico", detail: "El agente lee el retorno posterior al ruido." },
      liquidity: { label: "04 · Regla de profundidad", caption: "Proveedor de liquidez", detail: "Un retiro por umbral reduce ambas reservas." },
      arbitrage: { label: "05 · Corrección acotada", caption: "Arbitrajista", detail: "La capacidad limita el movimiento hacia la banda." },
      record: { label: "06 · Estado registrado", caption: "Después del arbitraje", detail: "Las métricas y comprobaciones cierran el tick." }
    }
  }
};

export default function SystemStoryboard({ stageId, locale }: { stageId: StoryboardStageId; locale: Locale }) {
  const words = copy[locale];
  const stage = words.stages[stageId];
  const uid = useId().replace(/:/g, "");

  return <figure className="system-storyboard" data-stage={stageId} aria-label={words.description}>
    <div className="system-storyboard-heading">
      <span className="mono">{words.title}</span>
      <strong>{stage.label}</strong>
    </div>
    <div className="system-storyboard-canvas">
    <svg viewBox="0 0 760 340" role="img" aria-label={`${stage.caption}. ${stage.detail}`}>
      <defs>
        <linearGradient id={`${uid}-glass-x`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="var(--story-glass)" stopOpacity=".24" /><stop offset=".5" stopColor="var(--panel)" stopOpacity=".72" /><stop offset="1" stopColor="var(--story-glass)" stopOpacity=".18" /></linearGradient>
        <linearGradient id={`${uid}-glass-y`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="var(--story-blue)" stopOpacity=".26" /><stop offset=".5" stopColor="var(--panel)" stopOpacity=".62" /><stop offset="1" stopColor="var(--story-blue)" stopOpacity=".2" /></linearGradient>
        <radialGradient id={`${uid}-orb`} cx="32%" cy="26%"><stop offset="0" stopColor="var(--panel)" /><stop offset=".34" stopColor="var(--story-green)" /><stop offset="1" stopColor="var(--story-green-dark)" /></radialGradient>
        <radialGradient id={`${uid}-amber-orb`} cx="32%" cy="26%"><stop offset="0" stopColor="var(--panel)" /><stop offset=".35" stopColor="var(--story-amber)" /><stop offset="1" stopColor="var(--story-amber-dark)" /></radialGradient>
        <filter id={`${uid}-shadow`} x="-30%" y="-30%" width="160%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>
        <marker id={`${uid}-arrow`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M1 1 7 4 1 7" fill="none" stroke="var(--accent)" strokeWidth="1.4" /></marker>
        <marker id={`${uid}-warning-arrow`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M1 1 7 4 1 7" fill="none" stroke="var(--micro-warning)" strokeWidth="1.4" /></marker>
      </defs>

      <g className="story-system-labels">
        <text x="115" y="44">{words.reference}</text>
        <text x="344" y="44">{words.pool}</text>
        <text x="553" y="44">{stage.caption}</text>
        <text x="390" y="318" textAnchor="middle">{words.reserves}</text>
      </g>

      <ellipse className="story-shadow" cx="390" cy="260" rx="277" ry="43" filter={`url(#${uid}-shadow)`} />
      <ellipse className="story-platform-side" cx="390" cy="233" rx="278" ry="73" />
      <ellipse className="story-platform-top" cx="390" cy="221" rx="278" ry="73" />
      <g className="story-grid">
        <ellipse cx="390" cy="221" rx="226" ry="59" />
        <ellipse cx="390" cy="221" rx="164" ry="43" />
        <ellipse cx="390" cy="221" rx="98" ry="26" />
        <path d="M112 221h556M390 148v146M199 169l382 103M199 273l382-104" />
      </g>

      <g className="story-cex">
        <ellipse className="story-foot-shadow" cx="193" cy="218" rx="32" ry="10" />
        <path className="story-reference-pillar" d="M188 214V96h10v118" />
        <ellipse className="story-ring" cx="193" cy="124" rx="35" ry="10" />
        <ellipse className="story-ring-inner" cx="193" cy="124" rx="23" ry="5" />
        <circle className="story-orb story-orb-cex" cx="193" cy="111" r="12" style={{ fill: `url(#${uid}-orb)` }} />
      </g>

      <g className="story-pool">
        <ellipse className="story-tank-shadow" cx="332" cy="207" rx="32" ry="10" />
        <path className="story-tank-base" d="M302 194v8c0 8 14 14 30 14s30-6 30-14v-8" />
        <path className="story-tank-glass" d="M304 115v77c0 8 13 14 28 14s28-6 28-14v-77" style={{ fill: `url(#${uid}-glass-x)` }} />
        <ellipse className="story-tank-rim" cx="332" cy="115" rx="28" ry="9" />
        <path className="story-reserve-liquid story-liquid-x" d="M306 157v34c0 7 12 12 26 12s26-5 26-12v-34c-16 4-35 4-52 0z" />
        <ellipse className="story-liquid-surface story-liquid-x" cx="332" cy="157" rx="26" ry="8" />
        <text className="story-object-label" x="332" y="106" textAnchor="middle">X</text>
      </g>
      <g className="story-pool story-pool-y">
        <ellipse className="story-tank-shadow" cx="430" cy="207" rx="32" ry="10" />
        <path className="story-tank-base" d="M400 194v8c0 8 14 14 30 14s30-6 30-14v-8" />
        <path className="story-tank-glass" d="M402 115v77c0 8 13 14 28 14s28-6 28-14v-77" style={{ fill: `url(#${uid}-glass-y)` }} />
        <ellipse className="story-tank-rim" cx="430" cy="115" rx="28" ry="9" />
        <path className="story-reserve-liquid story-liquid-y" d="M404 151v40c0 7 12 12 26 12s26-5 26-12v-40c-16 4-35 4-52 0z" />
        <ellipse className="story-liquid-surface story-liquid-y" cx="430" cy="151" rx="26" ry="8" />
        <text className="story-object-label" x="430" y="106" textAnchor="middle">Y</text>
      </g>

      <g className="story-agent story-noise-agent">
        <path className="story-agent-solid story-blue-agent" d="m555 173 15 15-15 15-15-15z" />
        <text x="555" y="218" textAnchor="middle">{words.noise}</text>
      </g>
      <g className="story-agent story-trend-agent">
        <path className="story-agent-solid story-green-agent" d="m493 116 13 23h-26z" />
        <text x="493" y="105" textAnchor="middle">{words.trend}</text>
      </g>
      <g className="story-agent story-liquidity-agent">
        <ellipse className="story-coin" cx="273" cy="218" rx="19" ry="6" />
        <path className="story-coin-side" d="M254 218v9c0 4 8 7 19 7s19-3 19-7v-9" />
        <ellipse className="story-coin" cx="273" cy="218" rx="19" ry="6" />
        <text x="273" y="251" textAnchor="middle">{words.provider}</text>
      </g>
      <g className="story-agent story-arbitrage-agent">
        <path className="story-agent-solid story-arb-agent" d="m504 229 14-17 14 17-14 17z" />
        <text x="518" y="259" textAnchor="middle">{words.arbitrage}</text>
      </g>

      <g className="story-flow story-flow-shock"><path d="M222 124C270 84 306 80 350 97" markerEnd={`url(#${uid}-warning-arrow)`} /><circle cx="222" cy="124" r="4" /></g>
      <g className="story-flow story-flow-noise"><path d="M540 185C504 166 483 157 455 161" markerEnd={`url(#${uid}-arrow)`} /><circle cx="540" cy="185" r="4" /></g>
      <g className="story-flow story-flow-trend"><path d="M487 139C469 158 460 169 448 178" markerEnd={`url(#${uid}-arrow)`} /><circle cx="487" cy="139" r="4" /></g>
      <g className="story-flow story-flow-liquidity"><path d="M302 194C276 180 258 175 240 169" markerEnd={`url(#${uid}-arrow)`} /><path d="M459 194C482 181 495 177 512 173" markerEnd={`url(#${uid}-arrow)`} /></g>
      <g className="story-flow story-flow-arbitrage"><path d="M508 214C478 128 333 124 223 125" markerEnd={`url(#${uid}-arrow)`} /><circle cx="508" cy="214" r="4" /></g>

      <g className="story-band-mark">
        <path d="M319 86h226M319 92h226" />
        <circle cx="430" cy="89" r="5" />
        <text x="319" y="77">−γ</text>
        <text x="418" y="77">{words.band}</text>
        <text x="545" y="77">+γ</text>
      </g>
      <g className="story-record-mark">
        <circle cx="620" cy="117" r="22" />
        <path d="m610 117 7 7 14-16" />
      </g>
    </svg>
    </div>
    <figcaption><span className="mono">{locale === "es" ? "CLAVE VISUAL" : "VISUAL KEY"}</span><p>{words.legend}</p></figcaption>
  </figure>;
}
