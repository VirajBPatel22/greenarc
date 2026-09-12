/**
 * Dashboard primitives, reproduced from the Figma Dashboard screen.
 *
 * Every dimension here is measured from the source file, not chosen. The grid
 * is 1440 wide: sidebar 261, content 1140, main card 1140x916 at radius 24 with
 * 20px padding and 20px gaps. Inner cards are radius 12 with 16 or 12 padding.
 */
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Inner card. Figma: radius 12, 1px #DFE1E7 border, white. */
export function Panel({
  className, style, children,
}: { className?: string; style?: React.CSSProperties; children: ReactNode }) {
  return (
    <div
      style={style}
      className={cn("rounded-xl border border-[#DFE1E7] bg-white", className)}
    >
      {children}
    </div>
  );
}

export function PanelHead({
  title, sub, right, className,
}: { title: string; sub?: string; right?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="min-w-0">
        <h3 className="text-[16px] font-bold leading-tight text-[#0D0D12]">{title}</h3>
        {sub && <p className="mt-1 font-body text-[11px] text-[#818898]">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

/**
 * Metric tile. Figma: 260x120, padding 16, icon tile 40x40 radius 10,
 * label 16/700, sublabel 11/400, value 24/700 with a small unit beside it.
 */
export function MetricCard({
  icon: Icon, label, sub, value, unit, valueSlot,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  sub: string;
  value?: string;
  unit?: string;
  valueSlot?: ReactNode;
}) {
  return (
    <Panel className="flex w-[260px] shrink-0 flex-col justify-between p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#EFF4FF]">
          <Icon className="size-[18px] text-[#2D71F7]" strokeWidth={1.9} />
        </span>
        <div className="min-w-0">
          <p className="text-[16px] font-bold leading-tight text-[#0D0D12]">{label}</p>
          <p className="font-body text-[11px] leading-tight text-[#818898]">{sub}</p>
        </div>
      </div>
      {valueSlot ?? (
        <p className="flex items-baseline gap-1.5">
          <span className="text-[22px] font-bold leading-none tracking-tight text-[#0D0D12]">
            {value}
          </span>
          <span className="font-body text-[12px] text-[#666D80]">{unit}</span>
        </p>
      )}
    </Panel>
  );
}

/**
 * Half-dial gauge. Figma draws a 270-degree arc with an outer scale, an inner
 * scale and a needle. Reproduced as SVG so it scales without a raster.
 */
export function Gauge({
  value, max, outerTicks, innerTicks, size = 260,
}: {
  value: number; max: number;
  outerTicks: number[]; innerTicks: number[];
  size?: number;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 - 26;
  const r = R - 34;
  const START = 150;          // degrees, measured clockwise from +x
  const SWEEP = 240;

  const pt = (deg: number, rad: number) => {
    const a = (deg * Math.PI) / 180;
    return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
  };
  const arc = (from: number, to: number, rad: number) => {
    const [x1, y1] = pt(from, rad);
    const [x2, y2] = pt(to, rad);
    const large = Math.abs(to - from) > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${rad} ${rad} 0 ${large} 1 ${x2} ${y2}`;
  };

  const frac = Math.max(0, Math.min(1, value / max));
  const needle = START + SWEEP * frac;

  return (
    <svg width={size} height={size * 0.86} viewBox={`0 0 ${size} ${size * 0.86}`}>
      <path d={arc(START, START + SWEEP, R)} stroke="#ECEFF3" strokeWidth={14}
            strokeLinecap="round" fill="none" />
      <path d={arc(START, needle, R)} stroke="#2D71F7" strokeWidth={14}
            strokeLinecap="round" fill="none" />
      <path d={arc(START, START + SWEEP, r)} stroke="#ECEFF3" strokeWidth={5}
            strokeLinecap="round" fill="none" />

      {outerTicks.map((t, i) => {
        const [x, y] = pt(START + (SWEEP * i) / (outerTicks.length - 1), R + 20);
        return (
          <text key={t} x={x} y={y} textAnchor="middle" dominantBaseline="middle"
                className="fill-[#0D0D12] font-sans text-[13px] font-semibold">
            {t}
          </text>
        );
      })}
      {innerTicks.map((t, i) => {
        const [x, y] = pt(START + (SWEEP * i) / (innerTicks.length - 1), r - 13);
        return (
          <text key={t} x={x} y={y} textAnchor="middle" dominantBaseline="middle"
                className="fill-[#A4ACB9] font-body text-[11px]">
            {t}
          </text>
        );
      })}

      {(() => {
        const [nx, ny] = pt(needle, R - 26);
        const [bx, by] = pt(needle + 150, 9);
        return <path d={`M ${bx} ${by} L ${nx} ${ny}`} stroke="#2D71F7"
                     strokeWidth={4} strokeLinecap="round" />;
      })()}
    </svg>
  );
}

/**
 * Concentric progress rings. Figma uses three tracks of decreasing radius with
 * a large percentage in the middle.
 */
export function RingChart({
  rings, center, caption, size = 200,
}: {
  rings: { value: number; color: string; label: string; display: string }[];
  center: string; caption: string; size?: number;
}) {
  const stroke = 9;
  const gap = 7;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {rings.map((ring, i) => {
          const rad = size / 2 - stroke / 2 - i * (stroke + gap);
          const circ = 2 * Math.PI * rad;
          return (
            <g key={ring.label}>
              <circle cx={size / 2} cy={size / 2} r={rad} fill="none"
                      stroke="#ECEFF3" strokeWidth={stroke} />
              <circle cx={size / 2} cy={size / 2} r={rad} fill="none"
                      stroke={ring.color} strokeWidth={stroke} strokeLinecap="round"
                      strokeDasharray={`${circ * ring.value} ${circ}`} />
            </g>
          );
        })}
      </svg>
      <div className="absolute grid place-items-center">
        <p className="flex items-baseline gap-0.5">
          <span className="text-[32px] font-bold leading-none text-[#0D0D12]">{center}</span>
          <span className="font-body text-[12px] text-[#666D80]">%</span>
        </p>
        <p className="font-body text-[11px] text-[#818898]">{caption}</p>
      </div>
    </div>
  );
}

/** Bar strip. Figma: 4px bars, 3px apart, filled portion brand, rest neutral. */
export function BarStrip({ filled, total = 34 }: { filled: number; total?: number }) {
  return (
    <div className="flex items-end gap-[3px]">
      {Array.from({ length: total }, (_, i) => (
        <span key={i}
              className={cn("h-9 w-1 rounded-pill",
                            i < Math.round(filled * total) ? "bg-[#2D71F7]" : "bg-[#ECEFF3]")} />
      ))}
    </div>
  );
}

/** Alert row. Figma: 311x154, radius 12, #F6F8FA fill, 12 padding. */
export function AlertCard({
  title, rows, note, stamp, tone = "warn",
}: {
  title: string;
  rows: [string, string][];
  note: string;
  stamp: string;
  tone?: "warn" | "bad";
}) {
  return (
    <div className="rounded-xl bg-[#F6F8FA] p-3">
      <div className="flex gap-2.5">
        <svg viewBox="0 0 20 20" className={cn("mt-0.5 size-4 shrink-0",
             tone === "bad" ? "fill-[#DF1C41]" : "fill-[#FFBE4C]")}>
          <path d="M10 1.6 19 17H1L10 1.6Z" />
          <path d="M10 7.2v4.4M10 13.6v.9" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold leading-tight text-[#0D0D12]">{title}</p>
          <dl className="mt-1.5 space-y-0.5">
            {rows.map(([k, v]) => (
              <div key={k} className="flex gap-1.5 font-body text-[11px]">
                <dt className="text-[#666D80]">{k}</dt>
                <dd className="font-medium text-[#0D0D12]">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 border-t border-[#DFE1E7] pt-2 font-body text-[11px] leading-relaxed text-[#666D80]">
            {note}
          </p>
          <p className="mt-1.5 font-body text-[11px] text-[#A4ACB9]">{stamp}</p>
        </div>
      </div>
    </div>
  );
}

/** Small square icon button, 40x40 radius 10, used at card corners. */
export function IconButton({
  icon: Icon, label,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
}) {
  return (
    <button aria-label={label}
            className="grid size-10 shrink-0 place-items-center rounded-[10px] border border-[#DFE1E7] bg-white text-[#36394A] hover:bg-[#F6F8FA]">
      <Icon className="size-4" strokeWidth={1.9} />
    </button>
  );
}
