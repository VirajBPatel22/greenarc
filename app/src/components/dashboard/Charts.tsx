import { useMemo, useState } from "react";
import { ArrowUpRight, CaretDown } from "@phosphor-icons/react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

import { useHistory, type Snapshot } from "@/api/history";
import { useFigures, type AnalyzeTab } from "@/data/figures";
import { fmtInt, fmtPct } from "@/data/assessment";

/**
 * Two small charts, both from data that exists.
 *
 * Gap History is the snapshot history: one column per day (or week), one row
 * per closure-gap band, and a cell's shade is how many assessments landed in
 * that band that day. Before there are two snapshots it says so.
 *
 * Energy Consumption is the balance itself: one bar per asset the register
 * explains, then the residual the bill charges for and nothing explains.
 */
const HEAT = ["#ECEFF3", "#AAC4F3", "#80A6EE", "#5589E8", "#2B6BE2"] as const;
const BANDS = [
  { label: "20%+", min: 0.20, max: Infinity },
  { label: "15%", min: 0.15, max: 0.20 },
  { label: "10%", min: 0.10, max: 0.15 },
  { label: "5%", min: 0.05, max: 0.10 },
  { label: "0%", min: -Infinity, max: 0.05 },
] as const;
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

type Range = "Weekly View" | "Monthly View";

/** 5 bands × 7 columns of counts. Weekly: the last 7 days by weekday; monthly: the last 7 weeks. */
function heatGrid(history: Snapshot[], range: Range) {
  const now = new Date();
  const dayMs = 86_400_000;
  const colSpan = range === "Weekly View" ? dayMs : 7 * dayMs;
  const columns = 7;
  const start = now.getTime() - columns * colSpan;
  const counts = BANDS.map(() => Array<number>(columns).fill(0));
  for (const s of history) {
    const t = new Date(s.createdAt).getTime();
    if (t < start) continue;
    const col = Math.min(columns - 1, Math.floor((t - start) / colSpan));
    const row = BANDS.findIndex((b) => s.closureRho >= b.min && s.closureRho < b.max);
    if (row >= 0) counts[row][col] += 1;
  }
  const max = Math.max(1, ...counts.flat());
  const level = counts.map((r) => r.map((c) => (c === 0 ? 0 : Math.max(1, Math.round((c / max) * 4)))));
  const labels = Array.from({ length: columns }, (_, i) => {
    const d = new Date(start + (i + 0.5) * colSpan);
    return range === "Weekly View" ? DAYS[(d.getDay() + 6) % 7] : `${d.getDate()}/${d.getMonth() + 1}`;
  });
  return { counts, level, labels };
}

interface ChartsProps {
  onAnalyze: (tab?: AnalyzeTab) => void;
}

export function Charts({ onAnalyze }: ChartsProps) {
  const [range, setRange] = useState<Range>("Weekly View");
  const [tip, setTip] = useState<{ r: number; c: number } | null>(null);
  const history = useHistory();
  const { balance } = useFigures();
  const grid = useMemo(() => heatGrid(history, range), [history, range]);
  const enough = history.length >= 2;

  const bars = useMemo(() => {
    const assets = [...balance.perAsset].sort((x, y) => y.kwh - x.kwh);
    const rows = [
      ...assets.map((x) => ({ id: x.nodeId, name: x.name, kwh: x.kwh, residual: false })),
      { id: "residual", name: "Unattributed residual", kwh: balance.gapKwh, residual: true },
    ];
    const max = Math.max(1, ...rows.map((r) => r.kwh));
    return rows.map((r) => ({ ...r, pct: (r.kwh / max) * 100 }));
  }, [balance]);

  return (
    <div className="flex h-full flex-col gap-5">
      <div className="fig-card p-3">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[18px] font-medium leading-[1.4] text-black">Gap History</h3>
            <p className="text-[12px] leading-[1.5] text-ui-muted">
              {enough ? `${history.length} assessments · closure gap by band` : "One point per assessment"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 text-[14px] text-black"
                >
                  {range}
                  <CaretDown size={18} className="text-neutral-700" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={6}
                  className="z-50 overflow-hidden rounded-xl border border-neutral-300 bg-white p-1 shadow-xl"
                >
                  {(["Weekly View", "Monthly View"] as const).map((opt) => (
                    <DropdownMenu.Item
                      key={opt}
                      className="cursor-pointer rounded-lg px-3 py-2 text-[14px] outline-none hover:bg-neutral-50"
                      onSelect={() => setRange(opt)}
                    >
                      {opt}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
            <button
              type="button"
              onClick={() => onAnalyze("cycle")}
              className="fig-iconbtn"
              aria-label="Open gap analysis"
            >
              <ArrowUpRight size={18} />
            </button>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="flex h-[196px] flex-col justify-between py-0.5 text-[12px] text-ui-muted">
            {BANDS.map((b) => <span key={b.label}>{b.label}</span>)}
          </div>
          <div className="relative min-w-0 flex-1">
            <div className="grid grid-cols-7 gap-1">
              {grid.level.flatMap((row, r) =>
                row.map((level, c) => (
                  <button
                    key={`${range}-${r}-${c}`}
                    type="button"
                    className="h-9 rounded transition-transform hover:scale-[1.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600"
                    style={{ background: HEAT[level] }}
                    aria-label={`${grid.labels[c]} · ${grid.counts[r][c]} assessment(s) in the ${BANDS[r].label} band`}
                    onMouseEnter={() => setTip({ r, c })}
                    onMouseLeave={() => setTip(null)}
                    onFocus={() => setTip({ r, c })}
                    onBlur={() => setTip(null)}
                    onClick={() => onAnalyze("cycle")}
                  />
                )),
              )}
            </div>
            {!enough && (
              <div className="pointer-events-none absolute inset-0 grid place-items-center">
                <p className="rounded-xl border border-neutral-300 bg-white/95 px-3 py-2 text-center text-[12px] text-ui-muted shadow-sm">
                  No history yet — edit a nameplate or add a bill to add a point.
                </p>
              </div>
            )}
            {tip && enough && (
              <div
                className="pointer-events-none absolute z-10 rounded-xl border border-neutral-300 bg-white px-3 py-2 shadow-lg"
                style={{
                  left: `calc(${((tip.c + 0.5) / 7) * 100}% - 70px)`,
                  top: 8 + tip.r * 40,
                }}
              >
                <p className="flex items-center gap-1.5 text-[13px] font-medium text-black">
                  <span className="size-1.5 rounded-full bg-brand-400" />
                  {grid.counts[tip.r][tip.c]} assessment{grid.counts[tip.r][tip.c] === 1 ? "" : "s"}
                </p>
                <p className="text-[12px] text-ui-muted">{BANDS[tip.r].label} band · now {balance.rho}</p>
              </div>
            )}
            <div className="mt-2 grid grid-cols-7 text-center text-[12px] text-ui-muted">
              {grid.labels.map((d, i) => <span key={`${d}-${i}`}>{d}</span>)}
            </div>
          </div>
        </div>
      </div>

      <div className="fig-card p-3">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[18px] font-medium leading-[1.4] text-black">Energy Consumption</h3>
          <button
            type="button"
            onClick={() => onAnalyze("runtime")}
            className="grid size-8 place-items-center rounded-lg border border-neutral-300 text-neutral-700 hover:bg-neutral-50"
            aria-label="Open energy analysis"
          >
            <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="mb-4 flex h-16 items-end gap-1.5">
          {bars.map((b) => (
            <button
              key={b.id}
              type="button"
              className="flex-1 rounded-sm hover:opacity-80"
              style={{ height: `${Math.max(4, b.pct)}%`, background: b.residual ? "#FFBE4C" : "#2B6BE2" }}
              title={`${b.name} · ${fmtInt(b.kwh)} kWh`}
              aria-label={`${b.name} ${fmtInt(b.kwh)} kWh`}
              onClick={() => onAnalyze(b.residual ? "cycle" : "runtime")}
            />
          ))}
        </div>
        <div className="border-t border-neutral-200 pt-3">
          <p className="text-[14px] font-medium text-black">Billed: {balance.billed} kWh</p>
          <p className="text-[14px] text-ui-muted">
            Attributable: {balance.attributable} kWh · residual {balance.gap} kWh ({fmtPct(balance.gapKwh / Math.max(1, balance.billedKwh))})
          </p>
        </div>
      </div>
    </div>
  );
}
