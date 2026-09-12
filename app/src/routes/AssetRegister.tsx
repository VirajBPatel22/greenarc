import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FadersHorizontal, MagnifyingGlass, Plus } from "@phosphor-icons/react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { UnitCard } from "@/components/assets/UnitCard";
import { UnitDetail } from "@/components/assets/UnitDetail";
import { EventsPane } from "@/components/assets/EventsPane";
import { DeviceFormModal } from "@/components/plant/DeviceFormModal";
import { cn } from "@/lib/utils";
import { addUnit, isExtra, patchUnit, useRoster } from "@/data/roster";
import type { PlantUnit, UnitStatus } from "@/data/plant";

export default function AssetRegister() {
  const [params, setParams] = useSearchParams();
  const units = useRoster();
  const selected = units.find((u) => u.id === params.get("unit")) ?? null;
  const tab = params.get("tab") === "events" ? "events" : "machines";
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"All" | UnitStatus>("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [form, setForm] = useState<PlantUnit | null | "new">(null);

  const shown = units.filter((u) => {
    if (status !== "All" && u.status !== status) return false;
    if (q && !`${u.label} ${u.name} ${u.type} ${u.location}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const editing = form && form !== "new" ? form : null;

  return (
    <DashboardLayout
      title="Asset Register"
      subtitle="Nameplate and assessment figures · not live compressor telemetry"
    >
      {selected ? (
        <UnitDetail
          unit={selected}
          initialTab={params.get("view") === "graphics" ? "graphics" : "status"}
          onBack={() => setParams(tab === "events" ? { tab: "events" } : {})}
          onEdit={(id) => setForm(units.find((u) => u.id === id) ?? null)}
        />
      ) : (
        <div className="flex flex-col gap-4 pb-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex rounded-xl bg-neutral-100 p-1">
              {(["machines", "events"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setParams(t === "events" ? { tab: "events" } : {})}
                  className={cn(
                    "rounded-lg px-4 py-1.5 text-[13px] font-medium capitalize",
                    tab === t ? "bg-brand-600 text-white" : "text-ui-muted hover:text-black",
                  )}
                >
                  {t === "machines" ? "Machines" : "Events"}
                </button>
              ))}
            </div>
            {tab === "machines" && (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search Machines ..."
                    className="h-10 w-56 rounded-xl border border-neutral-300 bg-white pl-9 pr-3 text-[13px] outline-none"
                  />
                </div>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setFilterOpen((v) => !v)}
                    className={cn(
                      "inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-[13px] font-medium",
                      status === "All" ? "border-neutral-300" : "border-brand-600 bg-ui-tint text-brand-600",
                    )}
                  >
                    <FadersHorizontal size={16} /> {status === "All" ? "Filter" : status}
                  </button>
                  {filterOpen && (
                    <div className="absolute right-0 top-12 z-10 w-40 overflow-hidden rounded-xl border border-neutral-300 bg-white py-1 shadow-xl">
                      {(["All", "Running", "Warning", "Unmeasured"] as const).map((s) => (
                        <button key={s} type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-neutral-50" onClick={() => { setStatus(s); setFilterOpen(false); }}>
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setForm("new")}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border-[1.5px] border-brand-400 bg-gradient-to-b from-brand-600 to-brand-400 px-3 text-[13px] font-medium text-white"
                >
                  <Plus size={16} /> Add device
                </button>
              </div>
            )}
          </div>

          {tab === "machines" ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((u) => (
                <UnitCard
                  key={u.id}
                  unit={u}
                  onView={(id) => setParams({ unit: id })}
                  onEdit={(id) => setForm(units.find((x) => x.id === id) ?? null)}
                />
              ))}
              {shown.length === 0 && (
                <p className="col-span-full py-12 text-center text-[13px] text-ui-muted">No units match.</p>
              )}
            </div>
          ) : (
            <EventsPane onView={(id) => setParams({ unit: id })} />
          )}
        </div>
      )}

      <DeviceFormModal
        open={form !== null}
        unit={editing}
        onClose={() => setForm(null)}
        onSave={(u) => {
          if (form === "new" || isExtra(u.id)) addUnit(u);
          else patchUnit(u.id, u);
          setForm(null);
        }}
      />
    </DashboardLayout>
  );
}
