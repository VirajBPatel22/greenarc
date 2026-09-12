import { useState } from "react";
import { ArrowUpRight, FadersHorizontal, MagnifyingGlass } from "@phosphor-icons/react";

import { FigSelect } from "@/components/chrome/FigSelect";
import { cn } from "@/lib/utils";
import { useAssessment } from "@/api/assessment";
import { useHistory } from "@/api/history";
import { registerEvents, type EventKind } from "@/data/register";
import { unitsFromAssessment } from "@/data/plant";

const KIND_TONE: Record<EventKind, string> = {
  Finding: "text-brand-600",
  Measure: "text-success-700",
  Closure: "text-warning-700",
  Unmeasured: "text-neutral-600",
  Bundle: "text-danger",
  Assessment: "text-neutral-700",
};

interface EventsPaneProps {
  onView: (unitId: string) => void;
}

export function EventsPane({ onView }: EventsPaneProps) {
  const a = useAssessment();
  const history = useHistory();
  const units = unitsFromAssessment(a);
  const [unit, setUnit] = useState("all");
  const [kind, setKind] = useState<"All" | EventKind>("All");
  const [kindOpen, setKindOpen] = useState(false);
  const [wide, setWide] = useState(false);
  const [q, setQ] = useState("");

  const rows = registerEvents(a, history).filter((e) => {
    if (unit !== "all" && e.unitId !== unit && e.unitLabel !== unit) return false;
    if (kind !== "All" && e.kind !== kind) return false;
    if (q && !`${e.event} ${e.description} ${e.unitLabel}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <section className={cn("fig-card overflow-hidden p-5 flex flex-col", wide ? "fixed inset-4 z-40 shadow-2xl" : "h-[calc(100vh-140px)]")}>
      <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-medium text-black">Assessment event log</h2>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <MagnifyingGlass size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search events..."
              className="h-10 w-48 rounded-xl border border-neutral-300 bg-white pl-8 pr-3 text-[13px] outline-none"
            />
          </div>
          <FigSelect
            ariaLabel="Filter unit"
            value={unit}
            onChange={setUnit}
            options={[{ id: "all", label: "All units" }, ...units.map((u) => ({ id: u.id, label: u.label }))]}
          />
          <div className="relative">
            <button type="button" onClick={() => setKindOpen((v) => !v)} className="inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-300 px-3 text-[13px] font-medium">
              <FadersHorizontal size={16} /> {kind === "All" ? "Filter" : kind}
            </button>
            {kindOpen && (
              <div className="absolute right-0 top-12 z-30 w-40 overflow-hidden rounded-xl border border-neutral-300 bg-white py-1 shadow-xl">
                {(["All", "Finding", "Measure", "Closure", "Unmeasured", "Bundle"] as const).map((k) => (
                  <button key={k} type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-neutral-50" onClick={() => { setKind(k); setKindOpen(false); }}>
                    {k}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button type="button" onClick={() => setWide((v) => !v)} className="fig-iconbtn-sm" aria-label="Expand">
            <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
      <div className="flex-1 min-h-0 overflow-auto scrollbar-none">
        <table className="w-full min-w-[800px] text-left relative">
          <thead className="sticky top-0 bg-neutral-50 z-10 after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-neutral-200 before:absolute before:inset-x-0 before:top-0 before:border-t before:border-neutral-200">
            <tr>
              {["Provenance", "Category", "Event", "Description", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-[12px] font-medium text-black">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-neutral-200 last:border-0 hover:bg-neutral-50/60">
                <td className="px-4 py-3 text-[13px] text-ui-muted">{row.time}</td>
                <td className="px-4 py-3 text-[13px]">
                  <span className={cn("inline-flex items-center gap-1.5 text-[12px] font-medium", KIND_TONE[row.kind])}>
                    <span className="size-1.5 rounded-full bg-current" /> {row.kind}
                  </span>
                </td>
                <td className="px-4 py-3 text-[13px] font-medium">{row.event}</td>
                <td className="max-w-[28rem] truncate px-4 py-3 text-[13px] text-ui-muted">{row.description}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onView(row.unitId.startsWith("u-") ? row.unitId : units[0]?.id ?? row.unitId)}
                    className="inline-flex items-center gap-1 rounded-lg bg-ui-tint px-3 py-1 text-[13px] font-medium text-brand-600"
                  >
                    View <ArrowUpRight size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
