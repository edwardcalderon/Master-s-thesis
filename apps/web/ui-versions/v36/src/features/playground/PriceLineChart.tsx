import type { Locale } from "@tesis/content";

export type PriceLinePoint = { tick: number; cexPrice: number; dexPrice: number };

export default function PriceLineChart({
  points,
  band,
  locale,
  labels,
  currentTick,
}: {
  points: PriceLinePoint[];
  band: number;
  locale: Locale;
  labels: { cex: string; dex: string; band: string; tick: string };
  currentTick?: number;
}) {
  const width = 760;
  const height = 300;
  const padding = { top: 18, right: 18, bottom: 34, left: 54 };
  const values = points.flatMap((point) => [point.cexPrice, point.dexPrice, point.cexPrice * Math.exp(band), point.cexPrice * Math.exp(-band)]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = Math.max(max - min, 0.001);
  const domainMin = min - spread * 0.12;
  const domainMax = max + spread * 0.12;
  const x = (index: number) => padding.left + (index / Math.max(points.length - 1, 1)) * (width - padding.left - padding.right);
  const y = (value: number) => padding.top + ((domainMax - value) / (domainMax - domainMin)) * (height - padding.top - padding.bottom);
  const line = (selector: (point: PriceLinePoint) => number) => points.map((point, index) => `${index === 0 ? "M" : "L"}${x(index).toFixed(2)},${y(selector(point)).toFixed(2)}`).join(" ");
  const bandPoints = [
    ...points.map((point, index) => `${x(index).toFixed(2)},${y(point.cexPrice * Math.exp(band)).toFixed(2)}`),
    ...points.map((point, index) => `${x(points.length - 1 - index).toFixed(2)},${y(points[points.length - 1 - index].cexPrice * Math.exp(-band)).toFixed(2)}`),
  ].join(" ");
  const currentIndex = currentTick === undefined ? -1 : points.findIndex((point) => point.tick === currentTick);

  return <div className="playground-chart-wrap">
    <div className="playground-chart-legend" aria-hidden="true">
      <span><i className="chart-key chart-key-cex" />{labels.cex}</span>
      <span><i className="chart-key chart-key-dex" />{labels.dex}</span>
      <span><i className="chart-key chart-key-band" />{labels.band}</span>
    </div>
    <svg className="playground-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${labels.cex}, ${labels.dex}, ${labels.band}`}>
      {[0, 0.5, 1].map((fraction) => {
        const value = domainMax - (domainMax - domainMin) * fraction;
        const yy = y(value);
        return <g key={fraction}>
          <line x1={padding.left} x2={width - padding.right} y1={yy} y2={yy} className="chart-gridline" />
          <text x={padding.left - 8} y={yy + 4} className="chart-axis-label" textAnchor="end">{new Intl.NumberFormat(locale === "es" ? "es-ES" : "en-US", { maximumFractionDigits: 3 }).format(value)}</text>
        </g>;
      })}
      <polygon points={bandPoints} className="chart-band" />
      {currentIndex >= 0 && <line x1={x(currentIndex)} x2={x(currentIndex)} y1={padding.top} y2={height - padding.bottom} className="chart-current-tick" />}
      <path d={line((point) => point.cexPrice)} className="chart-cex-line" />
      <path d={line((point) => point.dexPrice)} className="chart-dex-line" />
      {currentIndex >= 0 && <>
        <circle cx={x(currentIndex)} cy={y(points[currentIndex].cexPrice)} r="4" className="chart-current-cex" />
        <circle cx={x(currentIndex)} cy={y(points[currentIndex].dexPrice)} r="4" className="chart-current-dex" />
      </>}
      <text x={padding.left} y={height - 8} className="chart-axis-label">{labels.tick} {points[0]?.tick ?? 0}</text>
      <text x={width - padding.right} y={height - 8} className="chart-axis-label" textAnchor="end">{labels.tick} {points.at(-1)?.tick ?? 0}</text>
    </svg>
  </div>;
}
