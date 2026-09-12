import { useEffect, useMemo, useState } from "react";
import {
  GitCommit, List, Cursor, Plus, SquaresFour, Trash, ArrowUp, ArrowUpRight,
} from "@phosphor-icons/react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { assessment, fmtInt } from "@/data/assessment";
import { INIT_PIPES, type Pipe, type PlantUnit } from "@/data/plant";
import { addUnit, patchUnit, resetLayout, useRoster } from "@/data/roster";
import { PlantCanvas } from "@/components/plant/PlantCanvas";
import { DeviceCard } from "@/components/plant/DeviceCard";
import { DeviceFormModal } from "@/components/plant/DeviceFormModal";
import { UnitDetail } from "@/components/plant/UnitDetail";
import { UnitSprite } from "@/components/plant/UnitSprite";

type SortKey = "name" | "demand" | "status";

export default function PlantFlow() {
  const roster = useRoster();
  const [units, setUnits] = useState<PlantUnit[]>(roster);
  const [pipes, setPipes] = useState<Pipe[]>(INIT_PIPES);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [mode, setMode] = useState<"select" | "draw">("select");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [form, setForm] = useState<PlantUnit | null | "new">(null);
  const [sort, setSort] = useState<SortKey>("demand");

  useEffect(() => {
    const apply = () => {
      const raw = window.location.hash.replace(/^#/, "");
      const id = raw.split("/")[0];
      setDetailId(id || null);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  useEffect(() => {
    setUnits(roster);
  }, [roster]);

  const openDetail = (id: string) => {
    setDetailId(id);
    window.history.replaceState(null, "", `#${id}`);
  };

  const closeDetail = () => {
    setDetailId(null);
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  };

  const detail = detailId ? units.find((u) => u.id === detailId) ?? null : null;

  const sorted = useMemo(() => {
    const copy = [...units];
    copy.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "status") return a.status.localeCompare(b.status);
      return b.kwh - a.kwh;
    });
    return copy;
  }, [units, sort]);

  return (
    <DashboardLayout
      title="Plant Flow"
      subtitle={`${assessment.facility.name} · ${fmtInt(assessment.closure.attributableKwh)} kWh on the graph`}
    >
      {detail ? (
        <UnitDetail unit={detail} onBack={closeDetail} onEdit={() => setForm(detail)} />
      ) : (
        <div className="fig-card mt-2 flex min-h-[calc(100vh-8rem)] flex-col gap-5 p-5 lg:flex-row">
          <section className="flex min-w-0 flex-[1.15] flex-col">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[18px] font-medium leading-[1.4] text-black">Plant Layout</h2>
              <div className="flex items-center gap-1 rounded-xl border border-neutral-300 bg-neutral-100 p-1">
                <ModeBtn active={mode === "select"} onClick={() => setMode("select")} icon={Cursor} label="Move" />
                <ModeBtn active={mode === "draw"} onClick={() => setMode("draw")} icon={GitCommit} label="Draw pipes" />
              </div>
            </div>
            {mode === "draw" && (
              <p className="mb-3 rounded-full bg-black px-4 py-2 text-center text-[12px] text-white">
                Click the canvas to draw. Enter finishes, Esc cancels.
              </p>
            )}
            <div>
              <PlantCanvas
                mode={mode}
                units={units}
                pipes={pipes}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onOpen={openDetail}
                onMove={(id, x, y) => setUnits((prev) => prev.map((u) => u.id === id ? { ...u, x, y } : u))}
                onMoveEnd={(id, x, y) => patchUnit(id, { x, y })}
                onPipesChange={setPipes}
              />
            </div>
            <div className="mt-3 flex justify-between">
              <button type="button" onClick={() => setPipes([])} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium text-danger hover:bg-danger-50">
                <Trash size={14} /> Clear pipes
              </button>
              <button type="button" onClick={() => { setPipes(INIT_PIPES); resetLayout(); }} className="rounded-lg px-3 py-1.5 text-[12px] font-medium text-ui-muted hover:bg-neutral-50">
                Reset layout
              </button>
            </div>
          </section>

          <section className="flex min-w-0 flex-1 flex-col">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button type="button" className="inline-flex h-12 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 text-[14px] font-medium text-black">
                      <ArrowUp size={18} />
                      Sort
                    </button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content align="start" sideOffset={6} className="z-50 rounded-xl border border-neutral-300 bg-white p-1 shadow-xl">
                      {([
                        ["demand", "Demand"],
                        ["name", "Name"],
                        ["status", "Status"],
                      ] as const).map(([id, lab]) => (
                        <DropdownMenu.Item key={id} className="cursor-pointer rounded-lg px-3 py-2 text-[14px] outline-none hover:bg-neutral-50" onSelect={() => setSort(id)}>
                          {lab}
                        </DropdownMenu.Item>
                      ))}
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
                <div className="flex h-12 items-center rounded-xl border border-neutral-300 p-1">
                  <button type="button" onClick={() => setView("list")} className={`grid size-10 place-items-center rounded-lg ${view === "list" ? "bg-white shadow-sm" : "text-neutral-600"}`} aria-label="List view">
                    <List size={20} />
                  </button>
                  <button type="button" onClick={() => setView("grid")} className={`grid size-10 place-items-center rounded-lg ${view === "grid" ? "bg-white shadow-sm" : "text-neutral-600"}`} aria-label="Grid view">
                    <SquaresFour size={20} />
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setForm("new")}
                className="inline-flex h-11 items-center gap-2 rounded-xl border-[1.5px] border-brand-400 bg-gradient-to-b from-brand-600 to-brand-400 px-4 text-[14px] font-medium text-white"
              >
                <Plus size={18} />
                Add Device
              </button>
            </div>

            <h3 className="mb-3 text-[18px] font-medium text-black">Machine Devices</h3>
            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              {view === "grid" ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {sorted.map((u) => (
                    <DeviceCard key={u.id} unit={u} selected={selectedId === u.id} onSelect={setSelectedId} onOpen={openDetail} onEdit={(id) => setForm(units.find((x) => x.id === id) ?? null)} />
                  ))}
                </div>
              ) : (
                <table className="w-full text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-neutral-300">
                      <th className="px-2 py-2.5 font-medium">Devices</th>
                      <th className="px-2 py-2.5 font-medium">Type</th>
                      <th className="px-2 py-2.5 font-medium">Device ID</th>
                      <th className="px-2 py-2.5 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((u) => (
                      <tr key={u.id} className={`h-12 border-b border-neutral-200 last:border-0 ${selectedId === u.id ? "bg-brand-50" : ""}`}>
                        <td className="px-2">
                          <button type="button" onClick={() => setSelectedId(u.id)} className="inline-flex items-center gap-2 font-medium text-black">
                            <UnitSprite kind={u.sprite} size="list" className="rounded" />
                            {u.name}
                          </button>
                        </td>
                        <td className="px-2 text-ui-muted">{u.type}</td>
                        <td className="px-2 text-ui-muted">{u.label}</td>
                        <td className="px-2">
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => setForm(u)}
                              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-ui-muted hover:bg-neutral-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => openDetail(u.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-brand-600"
                            >
                              <ArrowUpRight size={14} /> View
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </div>
      )}

      <DeviceFormModal
        open={form !== null}
        unit={form && form !== "new" ? form : null}
        onClose={() => setForm(null)}
        onSave={(u) => {
          if (form === "new") {
            addUnit({ ...u, x: 280, y: 180 + (units.length % 4) * 80 });
            setSelectedId(u.id);
          } else {
            patchUnit(u.id, u);
          }
          setForm(null);
        }}
      />
    </DashboardLayout>
  );
}

function ModeBtn({
  active, onClick, icon: Ico, label,
}: { active: boolean; onClick: () => void; icon: typeof Cursor; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium ${
        active ? "bg-white text-brand-600 shadow-sm" : "text-ui-muted hover:text-black"
      }`}
    >
      <Ico size={14} />
      {label}
    </button>
  );
}
