import { useState } from "react";
import { ArrowsInSimple, ArrowsOutSimple, Funnel } from "@phosphor-icons/react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

import { useAssessment } from "@/api/assessment";
import { fmtInr, fmtT } from "@/data/assessment";
import { Pill } from "@/components/ui/pill";
import type { AnalyzeTab } from "@/data/figures";

type Filter = "all" | "L1" | "L2" | "L4";

function tone(score: number) {
  if (score >= 0.55) return "critical" as const;
  if (score >= 0.35) return "leaking" as const;
  if (score >= 0.2) return "info" as const;
  return "ok" as const;
}

function label(score: number) {
  if (score >= 0.55) return "Critical";
  if (score >= 0.35) return "Leaking";
  if (score >= 0.2) return "Watch";
  return "OK";
}

interface LeaksTableProps {
  onAnalyze: (tab?: AnalyzeTab) => void;
}

export function LeaksTable({ onAnalyze }: LeaksTableProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [expanded, setExpanded] = useState(false);
  const a = useAssessment();
  const rows = a.losses.filter((row) => filter === "all" || row.class === filter);

  const table = (
    <div className={expanded ? "fig-card flex max-h-[80vh] flex-col p-5" : "fig-card mt-6 p-3 flex flex-col h-[320px]"}>
      <div className="mb-4 flex shrink-0 items-center justify-between">
        <h3 className="text-[18px] font-medium leading-[1.4] text-black">Energy Consumption Log Table</h3>
        <div className="flex items-center gap-2">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 text-[14px] font-medium text-black"
              >
                <Funnel size={20} className="text-neutral-700" />
                {filter === "all" ? "Filter" : filter}
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={6}
                className="z-[70] overflow-hidden rounded-xl border border-neutral-300 bg-white p-1 shadow-xl"
              >
                {([
                  ["all", "All findings"],
                  ["L1", "L1 · Material"],
                  ["L2", "L2 · SEC"],
                  ["L4", "L4 · Closure"],
                ] as const).map(([id, lab]) => (
                  <DropdownMenu.Item
                    key={id}
                    className="cursor-pointer rounded-lg px-3 py-2 text-[14px] outline-none hover:bg-neutral-50"
                    onSelect={() => setFilter(id)}
                  >
                    {lab}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
          <button
            type="button"
            className="fig-iconbtn"
            aria-label={expanded ? "Collapse table" : "Expand table"}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? <ArrowsInSimple size={20} /> : <ArrowsOutSimple size={20} />}
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        <table className="w-full text-left relative">
          <thead className="sticky top-0 bg-white z-10 after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-neutral-300">
            <tr>
              <th className="px-2 py-2.5 text-[14px] font-medium text-black">Finding</th>
              <th className="px-2 py-2.5 text-[14px] font-medium text-black">Class</th>
              <th className="px-2 py-2.5 text-[14px] font-medium text-black">tCO₂e</th>
              <th className="px-2 py-2.5 text-[14px] font-medium text-black">At risk</th>
              <th className="px-2 py-2.5 text-[14px] font-medium text-black">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                tabIndex={0}
                role="button"
                className="h-10 cursor-pointer border-b border-neutral-200 last:border-0 hover:bg-neutral-50 focus-visible:bg-neutral-50 focus-visible:outline-none"
                onClick={() => onAnalyze(row.class === "L4" ? "cycle" : row.class === "L2" ? "runtime" : "performance")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onAnalyze(row.class === "L4" ? "cycle" : row.class === "L2" ? "runtime" : "performance");
                  }
                }}
              >
                <td className="px-2 text-[14px] font-medium text-black">{row.title}</td>
                <td className="px-2 font-mono text-[13px] text-neutral-700">{row.class}</td>
                <td className="px-2 text-[14px] tabular-nums text-neutral-700">{fmtT(row.t)}</td>
                <td className="px-2 text-[14px] tabular-nums text-neutral-700">
                  {row.class === "L4" ? fmtInr(a.closure.gapCostInr) : "—"}
                </td>
                <td className="px-2">
                  <Pill tone={tone(row.score)}>{label(row.score)}</Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (!expanded) return table;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-6">
      <button
        type="button"
        aria-label="Close expanded table"
        className="absolute inset-0 bg-[#132649]/25"
        onClick={() => setExpanded(false)}
      />
      <div className="relative w-full max-w-5xl">{table}</div>
    </div>
  );
}
