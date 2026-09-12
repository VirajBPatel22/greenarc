import { useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, ArrowsOutSimple, ClockCountdown, DotsThree,
  DownloadSimple, Drop, Funnel, Gauge, Lightning, PencilSimple,
} from "@phosphor-icons/react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

import { useAssessment } from "@/api/assessment";
import { fmtInt, fmtPct, type Assessment } from "@/data/assessment";
import type { PlantUnit } from "@/data/plant";
import { StatusChip } from "@/components/chrome/StatusChip";
import { AnalysisModal } from "@/components/dashboard/AnalysisModal";
import { OptimizeModal } from "@/components/dashboard/OptimizeModal";
import type { AnalyzeTab } from "@/data/figures";
import { DocumentsPane } from "./DocumentsPane";
import { UnitSprite } from "./UnitSprite";

interface UnitDetailProps {
  unit: PlantUnit;
  onBack: () => void;
  onEdit?: () => void;
}

export function UnitDetail({ unit, onBack, onEdit }: UnitDetailProps) {
  const [tab, setTab] = useState<"machine" | "docs">(
    () => (window.location.hash.includes("/docs") ? "docs" : "machine"),
  );
  const [alarm, setAlarm] = useState(true);
  const [pane, setPane] = useState<"analyze" | "optimize" | null>(null);
  const [analyzeTab, setAnalyzeTab] = useState<AnalyzeTab>("cycle");
  const [filter, setFilter] = useState<"all" | "measure" | "finding">("all");
  const [expanded, setExpanded] = useState(false);

  const a = useAssessment();
  const rows = useMemo(() => historyRows(unit, a), [unit, a]);
  const shown = rows.filter((r) => filter === "all" || r.kind === filter);
  const ofBill = unit.kwh / a.closure.billedKwh;
  const unmeasured = unit.status === "Unmeasured" || unit.kwh === 0;
  const saving = unmeasured
    ? 0
    : unit.measures[0]
      ? Math.round((a.macc.find((m) => m.key === unit.measures[0].key)?.evidence.saving_fraction as number ?? 0) * 100)
      : Math.round(a.sec.gamma * 100);

  const exportUnit = () => {
    const blob = new Blob([JSON.stringify({
      unit,
      facility: a.facility,
      related: a.macc.filter((m) => m.nodeId === unit.id),
    }, null, 2)], { type: "application/json" });
    const el = document.createElement("a");
    el.href = URL.createObjectURL(blob);
    el.download = `${unit.label}.json`;
    el.click();
    URL.revokeObjectURL(el.href);
  };

  return (
    <div className="fig-card p-5">
      <div className="mb-5 flex items-center justify-between gap-4">
        <button type="button" onClick={onBack} className="flex items-center gap-3 text-[18px] font-medium text-black">
          <span className="grid size-10 place-items-center rounded-xl border border-neutral-300 bg-white">
            <ArrowLeft size={20} />
          </span>
          {unit.label}
        </button>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 text-[14px] font-medium text-black"
          >
            <PencilSimple size={16} />
            Edit device
          </button>
        )}
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-12 items-center gap-1 rounded-xl border border-neutral-300 bg-neutral-100 p-2">
          <TabBtn active={tab === "machine"} onClick={() => {
            setTab("machine");
            if (unit.id) window.history.replaceState(null, "", `#${unit.id}`);
          }}>Machine Details</TabBtn>
          <TabBtn active={tab === "docs"} onClick={() => {
            setTab("docs");
            if (unit.id) window.history.replaceState(null, "", `#${unit.id}/docs`);
          }}>Documents</TabBtn>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex h-11 items-center gap-3 rounded-xl border border-neutral-300 bg-white px-3 text-[14px] text-black">
            <button
              type="button"
              role="switch"
              aria-checked={alarm}
              onClick={() => setAlarm((v) => !v)}
              className={`relative h-6 w-11 rounded-full ${alarm ? "bg-brand-600" : "bg-neutral-300"}`}
            >
              <span className={`absolute top-0.5 size-5 rounded-full bg-white transition ${alarm ? "left-5" : "left-0.5"}`} />
            </button>
            {alarm ? "Turn Off Alarm" : "Turn On Alarm"}
          </label>
          <button
            type="button"
            onClick={exportUnit}
            className="inline-flex h-11 items-center gap-2 rounded-xl border-[1.5px] border-brand-400 bg-gradient-to-b from-brand-600 to-brand-400 px-4 text-[14px] font-medium text-white"
          >
            <DownloadSimple size={18} />
            Export
          </button>
        </div>
      </div>

      {tab === "docs" ? (
        <DocumentsPane unit={unit} />
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="flex flex-col gap-5">
            <div className="overflow-hidden rounded-xl border border-neutral-300 bg-neutral-100">
              <div className="flex items-center justify-between gap-3 bg-gradient-to-t from-brand-400 to-brand-200 px-3 py-2">
                <span className="min-w-0 truncate text-[16px] font-medium text-white">{unit.label}</span>
                <StatusChip status={unit.status} />
              </div>
              <div className="flex items-center gap-8 px-8 py-6">
                <UnitSprite kind={unit.sprite} size="detail" className="shrink-0" />
                <dl className="min-w-0 flex-1 space-y-1.5 text-[16px]">
                  <DetailRow label="Name" value={unit.name} />
                  <DetailRow label="Type" value={unit.type} />
                  <DetailRow label="Location" value={unit.location} />
                  <DetailRow label="Demand" value={unit.kwhDisplay} />
                  <DetailRow label="Provenance" value={unit.tier} />
                </dl>
              </div>
            </div>

            <div className="rounded-xl border border-neutral-300 bg-neutral-100 p-3">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[18px] font-medium text-black">Performance Analyze</h3>
                <button
                  type="button"
                  onClick={() => { setAnalyzeTab("performance"); setPane("optimize"); }}
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 text-[14px] font-medium text-black"
                >
                  <ArrowUpRight size={18} />
                  Optimize
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <MiniStat icon={ClockCountdown} title="Demand" note="Attributable kWh" value={unmeasured ? "—" : fmtInt(unit.kwh)} unit={unmeasured ? undefined : "kWh"} />
                <MiniStat icon={Lightning} title="Share" note="Of explained demand" value={unmeasured ? "—" : unit.share} />
                <RingCard
                  icon={Drop}
                  title="Of the bill"
                  note="This unit / billed kWh"
                  pct={Math.round(ofBill * 100)}
                  caption={unmeasured ? "unmeasured" : fmtPct(ofBill)}
                  color="#2B6BE2"
                  tone={unmeasured ? "Unmeasured" : "Normal"}
                  onMenu={() => { setAnalyzeTab("cycle"); setPane("analyze"); }}
                />
                <RingCard
                  icon={Gauge}
                  title="Recoverable"
                  note={unit.measures[0] ? "Measure saving fraction" : "Facility SEC gap"}
                  pct={saving}
                  caption={unmeasured ? "unmeasured" : (unit.measures[0] ? `${saving}%` : fmtPct(a.sec.gamma))}
                  color="#FFBE4C"
                  tone={unmeasured ? "Unmeasured" : saving > 20 ? "Watch" : "Normal"}
                  onMenu={() => { setAnalyzeTab("runtime"); setPane("analyze"); }}
                />
              </div>
            </div>
          </div>

          <div className={expanded ? "fixed inset-4 z-40 fig-card p-5" : "fig-card p-3"}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[18px] font-medium text-black">Maintenance History</h3>
              <div className="flex gap-2">
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button type="button" className="inline-flex h-12 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 text-[14px] font-medium">
                      <Funnel size={18} />
                      {filter === "all" ? "Filter" : filter}
                    </button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content align="end" sideOffset={6} className="z-50 rounded-xl border border-neutral-300 bg-white p-1 shadow-xl">
                      {(["all", "measure", "finding"] as const).map((f) => (
                        <DropdownMenu.Item key={f} className="cursor-pointer rounded-lg px-3 py-2 text-[14px] outline-none hover:bg-neutral-50" onSelect={() => setFilter(f)}>
                          {f}
                        </DropdownMenu.Item>
                      ))}
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
                <button type="button" className="fig-iconbtn" aria-label="Expand history" onClick={() => setExpanded((v) => !v)}>
                  <ArrowsOutSimple size={18} />
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[14px]">
                <thead>
                  <tr className="border-b border-neutral-300">
                    <th className="px-2 py-2.5 font-medium">Source</th>
                    <th className="px-2 py-2.5 font-medium">Type</th>
                    <th className="px-2 py-2.5 font-medium">Task / Issue Found</th>
                    <th className="px-2 py-2.5 font-medium">Tier</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r) => (
                    <tr key={r.id} className="h-10 border-b border-neutral-200 last:border-0">
                      <td className="px-2 font-medium">{r.source}</td>
                      <td className="px-2 text-ui-muted">{r.type}</td>
                      <td className="px-2 text-ui-muted">{r.task}</td>
                      <td className="px-2">{r.tier}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <AnalysisModal
        isOpen={pane === "analyze"}
        tab={analyzeTab}
        onTab={setAnalyzeTab}
        onClose={() => setPane(null)}
        onOptimize={() => setPane("optimize")}
        initialDevice={unit.id}
      />
      <OptimizeModal isOpen={pane === "optimize"} onClose={() => setPane(null)} />
    </div>
  );
}

function historyRows(unit: PlantUnit, a: Assessment) {
  const rows = [
    ...unit.measures.flatMap((m) => {
      const full = a.macc.find((x) => x.key === m.key);
      return [
        { id: m.key, kind: "measure" as const, source: m.label, type: full?.family ?? "equipment", task: m.detail, tier: full?.tier ?? unit.tier },
        ...(full?.constraints ?? []).map((c, i) => ({
          id: `${m.key}-c${i}`,
          kind: "measure" as const,
          source: m.label,
          type: "constraint",
          task: c,
          tier: full?.tier ?? unit.tier,
        })),
      ];
    }),
    ...a.losses
      .filter((l) => l.nodeId === unit.id
        || (unit.id === "u-melt" && l.class === "L1")
        || ((unit.id === "u-comp" || unit.id === "u-cool" || unit.id === "u-dry" || unit.id === "u-tank") && l.class === "L2")
        || (unit.id === "u-aux" && l.class === "L4"))
      .map((l) => ({
        id: l.id,
        kind: "finding" as const,
        source: l.class,
        type: "finding",
        task: l.title,
        tier: l.tier,
      })),
  ];
  return rows;
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={active
        ? "h-8 rounded-lg bg-gradient-to-b from-brand-600 to-brand-400 px-3 text-[14px] font-medium text-white"
        : "h-8 rounded-lg px-3 text-[14px] font-medium text-black"}
    >
      {children}
    </button>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="font-medium text-black">{label}</dt>
      <dd className="text-ui-muted">{value}</dd>
    </div>
  );
}

function MiniStat({
  icon: Ico, title, note, value, unit,
}: { icon: typeof ClockCountdown; title: string; note: string; value: string; unit?: string }) {
  return (
    <div className="rounded-xl border border-neutral-300 bg-white p-4">
      <div className="mb-6 flex items-center gap-3">
        <span className="fig-tile"><Ico size={20} /></span>
        <div>
          <p className="text-[16px] font-medium text-black">{title}</p>
          <p className="text-[12px] text-ui-muted">{note}</p>
        </div>
      </div>
      <p className="flex items-end gap-2">
        <span className="text-[22px] font-medium text-black">{value}</span>
        {unit && <span className="text-[14px] text-ui-muted">{unit}</span>}
      </p>
    </div>
  );
}

function RingCard({
  icon: Ico, title, note, pct, caption, color, tone, onMenu,
}: {
  icon: typeof Drop; title: string; note: string; pct: number; caption: string;
  color: string; tone: string; onMenu: () => void;
}) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const filled = (Math.min(100, Math.max(0, pct)) / 100) * c;
  return (
    <div className="rounded-xl border border-neutral-300 bg-white p-3">
      <div className="mb-2 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="fig-tile"><Ico size={20} /></span>
          <div>
            <p className="text-[16px] font-medium text-black">{title}</p>
            <p className="text-[12px] text-ui-muted">{note}</p>
          </div>
        </div>
        <button type="button" className="fig-iconbtn size-12" aria-label="Open analysis" onClick={onMenu}>
          <DotsThree size={20} />
        </button>
      </div>
      <div className="relative mx-auto size-[140px]">
        <svg viewBox="0 0 140 140" className="-rotate-90 size-full" aria-hidden>
          <circle cx="70" cy="70" r={r} fill="none" stroke="#ECEFF3" strokeWidth="10" />
          <circle cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="10" strokeDasharray={`${filled} ${c}`} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[22px] font-medium text-black">{pct}%</span>
          <span className="text-[12px] text-ui-muted">{tone}</span>
        </div>
      </div>
      <p className="mt-1 text-center text-[14px] text-ui-muted">{caption}</p>
    </div>
  );
}
