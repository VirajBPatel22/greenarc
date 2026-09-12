/**
 * Charts, hand-built in SVG against the tokens.
 *
 * No chart library. Three reasons: a library's defaults are a rainbow and
 * fighting them costs more than drawing the mark; every value here comes from
 * the engine and has to carry a provenance tier, which no library models; and
 * these are a few specific marks, not a charting surface.
 *
 * Series colour is `--ga-chart-1..5` — one hue stepped by lightness, plus grey
 * for a reference. Severity uses `--ga-sev-*`, which is a meaning ramp.
 */
import { useId } from "react";

const fmt = new Intl.NumberFormat("en-IN");

/**
 * A 180° dial. Used for specific energy against a benchmark: the arc is the
 * measured value, the tick is the benchmark, and the band past it is the
 * overshoot — which is the whole point of the chart.
 */
export function Gauge({
  value, max, benchmark, best, label, unit,
}: {
  value: number; max: number; benchmark: number; best?: number;
  label: string; unit: string;
}) {
  const W = 260, H = 160, cx = W / 2, cy = 124, R = 96, SW = 14;
  const START = 180, SWEEP = 180;
  const pt = (deg: number, r: number) => {
    const a = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  };
  const arc = (from: number, to: number, r: number) => {
    const [x1, y1] = pt(from, r);
    const [x2, y2] = pt(to, r);
    return `M ${x1} ${y1} A ${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} 1 ${x2} ${y2}`;
  };
  const at = (v: number) => START + SWEEP * Math.min(1, Math.max(0, v / max));
  const [bx1, by1] = pt(at(benchmark), R - SW / 2 - 4);
  const [bx2, by2] = pt(at(benchmark), R + SW / 2 + 4);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="ga-chart" role="img"
         aria-label={`${label}: ${fmt.format(value)} ${unit}, benchmark ${fmt.format(benchmark)}`}>
      <path d={arc(START, START + SWEEP, R)} fill="none" strokeWidth={SW}
            stroke="var(--ga-grey-100)" strokeLinecap="round" />
      <path d={arc(START, at(Math.min(value, benchmark)), R)} fill="none" strokeWidth={SW}
            stroke="var(--ga-chart-1)" strokeLinecap="round" />
      {value > benchmark && (
        <path d={arc(at(benchmark), at(value), R)} fill="none" strokeWidth={SW}
              stroke="var(--ga-sev-high)" strokeLinecap="round" />
      )}
      <line x1={bx1} y1={by1} x2={bx2} y2={by2} stroke="var(--ga-ink-2)" strokeWidth={2} />
      <text x={cx} y={cy - 30} textAnchor="middle" className="ga-chart__val" fontSize={30}>
        {fmt.format(value)}
      </text>
      <text x={cx} y={cy - 10} textAnchor="middle">{unit}</text>
      <text x={cx - R} y={cy + 22} textAnchor="middle">0</text>
      <text x={cx + R} y={cy + 22} textAnchor="middle">{fmt.format(max)}</text>
      {best !== undefined && (
        <text x={cx} y={cy + 22} textAnchor="middle">best observed {fmt.format(best)}</text>
      )}
    </svg>
  );
}

/**
 * A donut. Used for the emissions split, where one slice is 92% — the shape
 * is the message, so the centre carries the total rather than a percentage.
 */
export function Donut({
  slices, centre, centreUnit, size = 168,
}: {
  slices: Array<{ name: string; value: number; color: string }>;
  centre: string; centreUnit: string; size?: number;
}) {
  const id = useId();
  const total = slices.reduce((n, s) => n + s.value, 0) || 1;
  const r = size / 2 - 12, c = 2 * Math.PI * r;
  // Offsets are precomputed rather than accumulated inside the map: a variable
  // mutated during render is the kind of thing that works until it doesn't.
  const arcs = slices.reduce<Array<{ name: string; color: string; len: number; at: number }>>(
    (acc, s) => {
      const prev = acc[acc.length - 1];
      const at = prev ? prev.at + prev.len : 0;
      return [...acc, { name: s.name, color: s.color, len: (s.value / total) * c, at }];
    },
    [],
  );
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="ga-chart"
         role="img"
         aria-label={slices.map((s) => `${s.name} ${Math.round((s.value / total) * 100)}%`).join(", ")}>
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        {arcs.map((a) => {
          const shown = Math.max(a.len - 2, 0);
          return (
            <circle key={`${id}-${a.name}`} cx={size / 2} cy={size / 2} r={r}
                    fill="none" stroke={a.color} strokeWidth={16}
                    strokeDasharray={`${shown} ${c - shown}`} strokeDashoffset={-a.at} />
          );
        })}
      </g>
      <text x={size / 2} y={size / 2 - 2} textAnchor="middle" className="ga-chart__val" fontSize={24}>
        {centre}
      </text>
      <text x={size / 2} y={size / 2 + 16} textAnchor="middle">{centreUnit}</text>
    </svg>
  );
}

/**
 * Horizontal bars, widths proportional to the largest row.
 *
 * Used for the energy balance: each attributable asset, then the residual.
 * The residual takes the severity colour rather than a series colour, because
 * it is the finding and not one more asset.
 */
export function Bars({
  rows, max,
}: {
  rows: Array<{ name: string; value: number; unit: string; color: string }>;
  max: number;
}) {
  return (
    <div className="ga-bars">
      {rows.map((r) => (
        <div className="ga-bars__row" key={r.name}>
          <div className="ga-bars__head">
            <span className="ga-bars__name">{r.name}</span>
            <span className="ga-bars__val">{fmt.format(r.value)} {r.unit}</span>
          </div>
          <div className="ga-bars__track">
            <div className="ga-bars__fill"
                 style={{ width: `${(r.value / max) * 100}%`, background: r.color }} />
          </div>
        </div>
      ))}
    </div>
  );
}
