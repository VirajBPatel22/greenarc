import { useState } from "react";
import { ArrowUpRight, CaretDown } from "@phosphor-icons/react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

import { balance } from "@/data/figures";
import type { AnalyzeTab } from "@/data/figures";

/** Figma heatmap (20165:35145): 5 time rows × 7 days, primary blue ramp. */
const HEAT = ["#ECEFF3", "#AAC4F3", "#80A6EE", "#5589E8", "#2B6BE2"] as const;
const WEEKLY = [
  [1, 2, 3, 4, 3, 2, 1],
  [2, 3, 4, 4, 3, 2, 1],
  [1, 2, 3, 3, 4, 2, 2],
  [2, 1, 2, 3, 2, 1, 0],
  [1, 1, 2, 2, 1, 0, 0],
] as const;
const MONTHLY = [
  [2, 3, 4, 3, 2, 1, 1],
  [3, 4, 4, 3, 3, 2, 1],
  [2, 2, 3, 4, 3, 2, 1],
  [1, 2, 2, 3, 2, 1, 0],
  [1, 1, 1, 2, 1, 0, 0],
] as const;
const HOURS = ["20%", "15%", "10%", "5%", "0%"];
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const TONE = ["Quiet", "Low", "Typical", "Elevated", "Peak"] as const;

const BARS = [
  72, 64, 80, 58, 90, 70, 76, 62, 84, 68,
  78, 60, 88, 74, 66, 82, 70, 92, 64, 76,
  40, 36, 44, 32, 48, 38, 42, 30, 46, 34,
];

interface ChartsProps {
  onAnalyze: (tab?: AnalyzeTab) => void;
}

export function Charts({ onAnalyze }: ChartsProps) {
  const [range, setRange] = useState<"Weekly View" | "Monthly View">("Weekly View");
  const [tip, setTip] = useState<{ r: number; c: number } | null>(null);
  const grid = range === "Weekly View" ? WEEKLY : MONTHLY;

  return (
    <div className="flex h-full flex-col gap-5">
      <div className="fig-card p-3">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-[18px] font-medium leading-[1.4] text-black">Gap History</h3>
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
            {HOURS.map((h) => <span key={h}>{h}</span>)}
          </div>
          <div className="relative min-w-0 flex-1">
            <div className="grid grid-cols-7 gap-1">
              {grid.flatMap((row, r) =>
                row.map((level, c) => (
                  <button
                    key={`${range}-${r}-${c}`}
                    type="button"
                    className="h-9 rounded transition-transform hover:scale-[1.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600"
                    style={{ background: HEAT[level] }}
                    aria-label={`${DAYS[c]} residual ${TONE[level]}`}
                    onMouseEnter={() => setTip({ r, c })}
                    onMouseLeave={() => setTip(null)}
                    onFocus={() => setTip({ r, c })}
                    onBlur={() => setTip(null)}
                    onClick={() => onAnalyze("cycle")}
                  />
                )),
              )}
            </div>
            {tip && (
              <div
                className="pointer-events-none absolute z-10 rounded-xl border border-neutral-300 bg-white px-3 py-2 shadow-lg"
                style={{
                  left: `calc(${((tip.c + 0.5) / 7) * 100}% - 70px)`,
                  top: 8 + tip.r * 40,
                }}
              >
                <p className="flex items-center gap-1.5 text-[13px] font-medium text-black">
                  <span className="size-1.5 rounded-full bg-brand-400" />
                  {TONE[grid[tip.r][tip.c]]}
                </p>
                <p className="text-[12px] text-ui-muted">Residual {balance.rho} of bill</p>
              </div>
            )}
            <div className="mt-2 grid grid-cols-7 text-center text-[12px] text-ui-muted">
              {DAYS.map((d, i) => <span key={`${d}-${i}`}>{d}</span>)}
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
        <div className="mb-4 flex h-10 items-end gap-0.5">
          {BARS.map((h, i) => (
            <button
              key={i}
              type="button"
              className="flex-1 rounded-sm hover:opacity-80"
              style={{
                height: `${h}%`,
                background: i < 20 ? "#2B6BE2" : "#ECEFF3",
              }}
              aria-label={`Interval ${i + 1}`}
              onClick={() => onAnalyze("runtime")}
            />
          ))}
        </div>
        <div className="border-t border-neutral-200 pt-3">
          <p className="text-[14px] font-medium text-black">Billed: {balance.billed} kWh</p>
          <p className="text-[14px] text-ui-muted">Attributable: {balance.attributable} kWh</p>
        </div>
      </div>
    </div>
  );
}
