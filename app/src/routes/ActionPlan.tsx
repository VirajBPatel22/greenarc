import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarBlank, CaretLeft, CaretRight, DotsThree, FadersHorizontal, Plus,
} from "@phosphor-icons/react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FigSelect } from "@/components/chrome/FigSelect";
import { FigModal } from "@/components/dashboard/FigModal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAssessment } from "@/api/assessment";
import { OFFLINE } from "@/api/client";
import { putPlan, usePlan } from "@/api/plan";
import { useEmployees } from "@/api/workspace";
import { unitsFromAssessment } from "@/data/plant";
import { fmtDue, today, type PlanColumn, type PlanTask } from "@/data/plan";

const COLS: { id: PlanColumn; label: string; dot: string }[] = [
  { id: "critical", label: "Critical today", dot: "bg-success" },
  { id: "overdue", label: "Overdue", dot: "bg-danger" },
  { id: "progress", label: "In progress", dot: "bg-warning" },
];

/**
 * The board. Seeded on the server from the latest assessment the first time
 * it is asked for; after that whoever moves a card owns it. Offline there is
 * no board to fetch, so the columns say so rather than showing cards that
 * would vanish on reload.
 */
export default function ActionPlan() {
  const navigate = useNavigate();
  const a = useAssessment();
  const units = useMemo(() => unitsFromAssessment(a), [a]);
  const people = useEmployees();
  const plan = usePlan();
  const tasks = plan ?? [];
  const [device, setDevice] = useState("all");
  const [colFilter, setColFilter] = useState<"All" | PlanColumn>("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [calOpen, setCalOpen] = useState(false);
  const [anchor, setAnchor] = useState(new Date());
  const [picked, setPicked] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [draft, setDraft] = useState({
    title: "",
    deviceId: units[0]?.id ?? a.facility.id,
    body: "",
    due: today(),
    start: today(),
    assigneeId: people[0]?.id ?? "",
  });

  const persist = (next: PlanTask[]) => putPlan(next);

  const visible = tasks.filter((t) => {
    if (device !== "all" && t.deviceId !== device && t.deviceLabel !== device) return false;
    if (colFilter !== "All" && t.column !== colFilter) return false;
    if (picked && t.due !== picked) return false;
    return true;
  });

  const monthLabel = anchor.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const cells = useMemo(() => monthCells(anchor), [anchor]);

  return (
    <DashboardLayout
      title="Action Plan"
      subtitle="MACC measures and ranked findings · move cards, don't invent work orders"
    >
      <div className="flex flex-col gap-4 pb-4 flex-1 min-h-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <FigSelect
              ariaLabel="Filter device"
              value={device}
              onChange={setDevice}
              options={[{ id: "all", label: "All units" }, ...units.map((u) => ({ id: u.id, label: u.label }))]}
            />
            <div className="relative flex h-10 items-center rounded-xl border border-neutral-300 bg-white">
              <button type="button" className="grid size-9 place-items-center" onClick={() => setPicked(shiftDate(picked || today(), -1))} aria-label="Previous day">
                <CaretLeft size={14} />
              </button>
              <button type="button" onClick={() => setCalOpen((v) => !v)} className="min-w-[7.5rem] px-1 text-[13px] font-medium">
                {picked ? fmtDue(picked) : "Select Date"}
              </button>
              <button type="button" className="grid size-9 place-items-center" onClick={() => setPicked(shiftDate(picked || today(), 1))} aria-label="Next day">
                <CaretRight size={14} />
              </button>
              {calOpen && (
                <div className="absolute left-0 top-12 z-20 w-[280px] rounded-xl border border-neutral-300 bg-white p-3 shadow-xl">
                  <div className="mb-2 flex items-center justify-between text-[13px] font-medium">
                    <button type="button" onClick={() => setAnchor(shiftMonth(anchor, -1))}><CaretLeft size={14} /></button>
                    {monthLabel}
                    <button type="button" onClick={() => setAnchor(shiftMonth(anchor, 1))}><CaretRight size={14} /></button>
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-ui-muted">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}
                  </div>
                  <div className="mt-1 grid grid-cols-7 gap-1">
                    {cells.map((c) => (
                      <button
                        key={c.iso + c.n}
                        type="button"
                        disabled={!c.inMonth}
                        onClick={() => { setPicked(c.iso); setCalOpen(false); }}
                        className={cn(
                          "grid h-9 place-items-center rounded-lg text-[13px]",
                          !c.inMonth && "text-neutral-300",
                          c.inMonth && "hover:bg-neutral-50",
                          picked === c.iso && "bg-brand-600 text-white",
                        )}
                      >
                        {c.n}
                      </button>
                    ))}
                  </div>
                  {picked && (
                    <button type="button" className="mt-2 text-[12px] text-brand-600" onClick={() => setPicked(null)}>Clear date</button>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Button variant="stroke" size="small" className="gap-2" onClick={() => setFilterOpen((v) => !v)}>
                <FadersHorizontal size={14} /> Filter
              </Button>
              {filterOpen && (
                <div className="absolute right-0 top-11 z-10 w-40 overflow-hidden rounded-xl border border-neutral-300 bg-white py-1 shadow-xl">
                  {(["All", "critical", "overdue", "progress"] as const).map((c) => (
                    <button key={c} type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-neutral-50" onClick={() => { setColFilter(c === "All" ? "All" : c); setFilterOpen(false); }}>
                      {c === "All" ? "All columns" : COLS.find((x) => x.id === c)?.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button variant="primary" size="small" className="gap-2" onClick={() => setAddOpen(true)} disabled={plan === null}>
              <Plus size={14} /> Add Schedule
            </Button>
          </div>
        </div>

        {plan === null && (
          <p className="rounded-xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-[13px] text-ui-muted">
            {OFFLINE
              ? "Offline snapshot — the board lives on the server, so there is nothing to show here."
              : "Loading the board…"}
          </p>
        )}

        <div className="grid gap-4 xl:grid-cols-3 flex-1 min-h-0">
          {COLS.map((col) => {
            const rows = visible.filter((t) => t.column === col.id);
            return (
              <section key={col.id} className="fig-card p-4 flex flex-col min-h-0">
                <div className="mb-3 flex shrink-0 items-center gap-2">
                  <span className={cn("size-2 rounded-full", col.dot)} />
                  <h2 className="flex-1 text-[16px] font-medium">{col.label}</h2>
                  <span className="grid size-7 place-items-center rounded-lg bg-brand-600 text-[12px] font-medium text-white">{rows.length}</span>
                </div>
                <ul className="flex flex-col gap-3 flex-1 min-h-0 overflow-y-auto scrollbar-none">
                  {rows.map((t) => {
                    const who = people.find((p) => p.id === t.assigneeId);
                    return (
                      <li key={t.id} className={cn("rounded-xl border border-neutral-200 bg-white p-3", col.id === "critical" && "border-l-4 border-l-success", col.id === "overdue" && "border-l-4 border-l-danger", col.id === "progress" && "border-l-4 border-l-warning")}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-[14px] font-medium text-black">{t.title}</h3>
                            <p className="text-[12px] text-ui-muted">{t.deviceLabel}</p>
                          </div>
                          <div className="relative">
                            <button type="button" className="grid size-8 place-items-center rounded-lg hover:bg-neutral-50" onClick={() => setMenu(menu === t.id ? null : t.id)} aria-label="Card menu">
                              <DotsThree size={16} />
                            </button>
                            {menu === t.id && (
                              <div className="absolute right-0 top-9 z-10 w-44 overflow-hidden rounded-xl border border-neutral-300 bg-white py-1 shadow-xl">
                                {COLS.filter((c) => c.id !== t.column).map((c) => (
                                  <button key={c.id} type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-neutral-50" onClick={() => { persist(tasks.map((x) => x.id === t.id ? { ...x, column: c.id } : x)); setMenu(null); }}>
                                    Move to {c.label}
                                  </button>
                                ))}
                                <button type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-neutral-50" onClick={() => { setMenu(null); navigate(t.source === "macc" ? "/advisor?topic=maintenance" : "/advisor?topic=findings"); }}>
                                  Open advisor
                                </button>
                                <button type="button" className="block w-full px-3 py-2 text-left text-[13px] text-danger hover:bg-neutral-50" onClick={() => { persist(tasks.filter((x) => x.id !== t.id)); setMenu(null); }}>
                                  Remove
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                        <p className="mt-2 text-[13px] leading-[1.5] text-ui-muted">{t.body}</p>
                        <div className="mt-3 flex items-center justify-between text-[12px]">
                          <span className="font-medium text-black">{who?.name ?? "Unassigned"}</span>
                          <span className="text-ui-muted">Due: {fmtDue(t.due)}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      <FigModal open={addOpen} onClose={() => setAddOpen(false)} labelledBy="add-sched" width={560}>
        <h3 id="add-sched" className="text-[18px] font-medium text-black">Add New Schedule</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-1">
            <span className="mb-1.5 block text-[13px] font-medium">Task Name</span>
            <input value={draft.title} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-[14px] outline-none" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium">Device</span>
            <select value={draft.deviceId} onChange={(e) => setDraft((d) => ({ ...d, deviceId: e.target.value }))} className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-[14px]">
              {units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-[13px] font-medium">Task Description</span>
            <textarea maxLength={200} value={draft.body} onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))} className="h-24 w-full rounded-xl border border-neutral-300 p-3 text-[14px] outline-none" />
            <span className="text-[11px] text-ui-muted">{draft.body.length}/200 · Copied into the board; not an engine figure.</span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium">Start Date</span>
            <span className="relative block">
              <input type="date" value={draft.start} onChange={(e) => setDraft((d) => ({ ...d, start: e.target.value }))} className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-[14px]" />
              <CalendarBlank size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            </span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium">Due Date</span>
            <input type="date" value={draft.due} onChange={(e) => setDraft((d) => ({ ...d, due: e.target.value }))} className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-[14px]" />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-[13px] font-medium">Assigned Technician</span>
            <select value={draft.assigneeId} onChange={(e) => setDraft((d) => ({ ...d, assigneeId: e.target.value }))} className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-[14px]">
              {people.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.position}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="stroke" size="small" onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button variant="primary" size="small" onClick={() => {
            if (!draft.title.trim()) return;
            persist([...tasks, {
              id: `user-${Date.now()}`,
              title: draft.title.trim(),
              deviceId: draft.deviceId,
              body: draft.body.trim() || "Operator-added task.",
              column: "progress",
              due: draft.due,
              assigneeId: draft.assigneeId || people[0]?.id || "",
              source: "user",
            }]);
            setAddOpen(false);
            setDraft((d) => ({ ...d, title: "", body: "" }));
          }}>Add to schedule</Button>
        </div>
      </FigModal>
    </DashboardLayout>
  );
}

function shiftMonth(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

function shiftDate(iso: string, n: number) {
  const d = new Date(iso);
  d.setDate(d.getDate() + n);
  return ymd(d);
}

function ymd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function monthCells(anchor: Date) {
  const y = anchor.getFullYear();
  const m = anchor.getMonth();
  const first = new Date(y, m, 1);
  const start = (first.getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const cells: { n: number; iso: string; inMonth: boolean }[] = [];
  for (let i = 0; i < start; i++) {
    const d = new Date(y, m, i - start + 1);
    cells.push({ n: d.getDate(), iso: ymd(d), inMonth: false });
  }
  for (let n = 1; n <= days; n++) {
    const d = new Date(y, m, n);
    cells.push({ n, iso: ymd(d), inMonth: true });
  }
  while (cells.length % 7) {
    const n = cells.length - start - days + 1;
    const d = new Date(y, m + 1, n);
    cells.push({ n: d.getDate(), iso: ymd(d), inMonth: false });
  }
  return cells;
}
