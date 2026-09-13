import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, ArrowSquareOut, ArrowUpRight, Check, CircleNotch, DownloadSimple,
  FadersHorizontal, Lightning, PencilSimple, Power, Sparkle, Thermometer, Warning,
  Waveform,
} from "@phosphor-icons/react";
import { get } from "@/api/client";
import {
  CartesianGrid, Line, LineChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis,
  Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

import { StatusChip } from "@/components/chrome/StatusChip";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/ui/pill";
import { cn } from "@/lib/utils";
import { useAssessment } from "@/api/assessment";
import { fmtInr, fmtInt, fmtPct } from "@/data/assessment";
import { useFigures } from "@/data/figures";
import { METRICS, formatMetric, metricValue, type MetricId } from "@/data/period";
import { eventsForUnit, type RegisterEvent } from "@/data/register";
import type { PlantUnit } from "@/data/plant";

interface UnitDetailProps {
  unit: PlantUnit;
  onBack: () => void;
  onEdit?: (id: string) => void;
  initialTab?: "status" | "graphics";
}

export function UnitDetail({ unit, onBack, onEdit, initialTab = "status" }: UnitDetailProps) {
  const [tab, setTab] = useState<"status" | "graphics">(initialTab);
  const [alarm, setAlarm] = useState(true);
  const navigate = useNavigate();
  const a = useAssessment();

  const exportCsv = () => {
    const measures = a.macc.filter((m) => m.nodeId === unit.id);
    const header = "field,value";
    const rows = [
      ["unit", unit.label],
      ["name", unit.name],
      ["demand_kwh", String(unit.kwh)],
      ["share", unit.share],
      ["tier", unit.tier],
      ["status", unit.status],
      ...measures.map((m) => [m.key, `${m.annualSaving}`]),
    ].map((r) => r.join(","));
    const blob = new Blob([`${header}\n${rows.join("\n")}\n`], { type: "text/csv" });
    const el = document.createElement("a");
    el.href = URL.createObjectURL(blob);
    el.download = `greenarc-${unit.label}.csv`;
    el.click();
    URL.revokeObjectURL(el.href);
  };

  return (
    <div className="flex flex-col gap-4 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="fig-iconbtn-sm" aria-label="Back">
            <ArrowLeft size={16} />
          </button>
          <h2 className="text-[18px] font-medium text-black">{unit.label}</h2>
          <div className="ml-2 flex rounded-xl bg-neutral-100 p-1">
            {(["status", "graphics"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-[13px] font-medium capitalize",
                  tab === t ? "bg-brand-600 text-white" : "text-ui-muted hover:text-black",
                )}
              >
                {t === "status" ? "Status" : "Graphics"}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-[13px] font-medium">
            <span className={cn("relative h-6 w-11 rounded-full", alarm ? "bg-brand-600" : "bg-neutral-300")}>
              <button
                type="button"
                role="switch"
                aria-checked={alarm}
                onClick={() => setAlarm((v) => !v)}
                className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform", alarm ? "translate-x-[22px]" : "translate-x-0.5")}
              />
            </span>
            {alarm ? "Alarms on" : "Alarms off"}
          </label>
          {onEdit && (
            <Button variant="stroke" size="small" className="gap-2" onClick={() => onEdit(unit.id)}>
              <PencilSimple size={14} /> Edit
            </Button>
          )}
          <Button variant="primary" size="small" className="gap-2" onClick={exportCsv}>
            <DownloadSimple size={14} /> Export
          </Button>
        </div>
      </div>
      {tab === "status" ? <StatusPane unit={unit} alarm={alarm} onAdvisor={() => navigate(`/advisor?topic=optimize&q=${unit.label}`)} /> : <GraphicsPane unit={unit} />}
    </div>
  );
}

function StatusPane({
  unit, alarm, onAdvisor,
}: { unit: PlantUnit; alarm: boolean; onAdvisor: () => void }) {
  const a = useAssessment();
  const share = metricValue(unit.id, "share");
  const saving = metricValue(unit.id, "saving");
  const alerts = eventsForUnit(unit.id);
  const visible = alarm ? alerts : [];
  const crit = alerts.filter((a) => a.severity === "Critical").length;
  const warn = alerts.filter((a) => a.severity === "Warning").length;
  const rem = alerts.filter((a) => a.severity === "Reminder").length;
  const [sev, setSev] = useState<"All" | RegisterEvent["severity"]>("All");
  const [open, setOpen] = useState(false);
  const filtered = visible.filter((a) => sev === "All" || a.severity === sev);
  const insight = unit.measures[0] ?? a.macc.find((m) => m.nodeId === "in-ingot");

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Thermometer} title="Demand" sub="Annual attributable" value={unit.kwhDisplay} />
        <Stat icon={Waveform} title="Share" sub="Of attributable" value={unit.kwh ? `${share.toFixed(1)}%` : "—"} />
        <Stat icon={Lightning} title="₹ at stake" sub="MACC on this node" value={saving ? fmtInr(saving) : "—"} />
        <div className="fig-card p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="fig-tile size-8"><Power size={16} /></span>
            <div>
              <h3 className="text-[14px] font-medium">Status</h3>
              <p className="text-[11px] text-ui-muted">{unit.tier}</p>
            </div>
          </div>
          <div className="flex justify-center">
            <StatusChip status={unit.status} on="paper" />
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <section className="fig-card p-5 xl:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-[16px] font-medium">Demand share</h3>
              <p className="text-[12px] text-ui-muted">Of attributable {fmtInt(a.closure.attributableKwh)} kWh</p>
            </div>
            <StatusChip status={unit.status} on="paper" />
          </div>
          <ShareGauge value={share} />
          <p className="mt-2 text-[28px] font-medium text-black">
            {unit.kwh ? `${share.toFixed(1)}%` : "unmeasured"}
          </p>
          <h4 className="mt-4 text-[14px] font-medium">Findings on this node</h4>
          <ul className="mt-2 space-y-2">
            {unit.measures.length === 0 && (
              <li className="rounded-xl bg-neutral-50 p-3 text-[13px] text-ui-muted">No MACC measure is attached. Open Plant Flow to inspect the register graphic.</li>
            )}
            {unit.measures.map((m) => (
              <li key={m.key} className="rounded-xl bg-warning-50 p-3">
                <p className="flex items-center gap-1 text-[13px] font-medium text-black"><Warning size={14} /> {m.label}</p>
                <p className="mt-1 text-[12px] text-ui-muted">{m.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-4 xl:col-span-3">
          <section className="fig-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 p-4">
              <h3 className="text-[16px] font-medium">Live Alert</h3>
              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <span className="rounded-full bg-danger-50 px-2 py-0.5 text-danger">{crit} Critical</span>
                <span className="rounded-full bg-warning-50 px-2 py-0.5 text-warning-700">{warn} Warning</span>
                <span className="rounded-full bg-info-50 px-2 py-0.5 text-info-700">{rem} Reminder</span>
                <div className="relative">
                  <button type="button" className="fig-iconbtn-sm" onClick={() => setOpen((v) => !v)} aria-label="Filter">
                    <FadersHorizontal size={16} />
                  </button>
                  {open && (
                    <div className="absolute right-0 top-11 z-10 w-32 overflow-hidden rounded-xl border border-neutral-300 bg-white py-1 shadow-xl">
                      {(["All", "Critical", "Warning", "Reminder"] as const).map((s) => (
                        <button key={s} type="button" className="block w-full px-3 py-2 text-left text-[12px] hover:bg-neutral-50" onClick={() => { setSev(s); setOpen(false); }}>{s}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <thead>
                  <tr className="border-y border-neutral-200 bg-neutral-50">
                    {["Tier", "Unit", "Alert", "Severity", "Description", ""].map((h) => (
                      <th key={h} className="px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-ui-muted">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, 8).map((row) => (
                    <tr key={row.id} className="border-b border-neutral-200 last:border-0">
                      <td className="px-3 py-2 text-[12px] text-ui-muted">{row.time}</td>
                      <td className="px-3 py-2 text-[12px]">{row.unitLabel}</td>
                      <td className="px-3 py-2 text-[12px] font-medium">{row.event}</td>
                      <td className="px-3 py-2 text-[12px]">{row.severity}</td>
                      <td className="max-w-[16rem] truncate px-3 py-2 text-[12px] text-ui-muted">{row.description}</td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={onAdvisor}
                          className="inline-flex items-center gap-1 rounded-lg bg-ui-tint px-2 py-1 text-[12px] font-medium text-brand-600"
                        >
                          View <ArrowUpRight size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={6} className="px-3 py-6 text-center text-[13px] text-ui-muted">{alarm ? "No rows for this filter." : "Alarms are off."}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <MachineAIInsight unit={unit} onAdvisor={onAdvisor} />
        </div>
      </div>
    </>
  );
}

function GraphicsPane({ unit }: { unit: PlantUnit }) {
  const a = useAssessment();
  const { explainedShare, secFigures } = useFigures();
  const [active, setActive] = useState<Record<MetricId, boolean>>({
    demand: true, share: true, sec: true, emissions: false, saving: false,
  });
  const [filter, setFilter] = useState("All");
  const hours = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00", "00:00"];
  const chart = hours.map((label) => ({
    label,
    demand: metricValue(unit.id, "demand") / 365,
    share: metricValue(unit.id, "share"),
    sec: metricValue(unit.id, "sec"),
    emissions: metricValue(unit.id, "emissions") / 365,
    saving: metricValue(unit.id, "saving") / 365,
  }));
  const measures = a.macc.filter(
    (m) => m.nodeId === unit.id || (unit.id === "u-melt" && m.nodeId === "in-ingot"),
  );
  const radar = useMemo(() => {
    const tierScore = unit.tier === "T1" ? 95 : unit.tier === "T2" ? 80 : unit.tier === "T3" ? 45 : 15;
    const rec = unit.kwh ? Math.min(100, (unit.measures.reduce((s, m) => {
      const full = a.macc.find((x) => x.key === m.key);
      return s + (full?.energyKwh ?? 0);
    }, 0) / unit.kwh) * 100) : 0;
    return [
      { axis: "Explained share", current: Math.min(100, metricValue(unit.id, "share")), standard: 100 },
      { axis: "SEC vs cluster", current: Math.min(100, (secFigures.benchmark / secFigures.value) * 100), standard: 100 },
      { axis: "Recoverable", current: rec, standard: 80 },
      { axis: "Measures on node", current: unit.measures.length ? 80 : 15, standard: 80 },
      { axis: "Provenance", current: tierScore, standard: 80 },
    ];
  }, [unit, a, secFigures]);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MiniGauge title="Demand" value={formatMetric("demand", metricValue(unit.id, "demand"))} unit="kWh" color="#2B6BE2" t={Math.min(1, metricValue(unit.id, "demand") / a.closure.attributableKwh)} />
        <MiniGauge title="Share" value={formatMetric("share", metricValue(unit.id, "share"))} unit="%" color="#F5A623" t={metricValue(unit.id, "share") / 100} />
        <MiniGauge title="SEC" value={formatMetric("sec", metricValue(unit.id, "sec"))} unit="kWh/t" color="#146E3C" t={metricValue(unit.id, "sec") / 2000} />
        <MiniGauge title="₹ at stake" value={formatMetric("saving", metricValue(unit.id, "saving"))} unit="" color="#E11D48" t={Math.min(1, metricValue(unit.id, "saving") / a.bundle.annualSaving)} />
      </div>
      <div className="grid gap-4 xl:grid-cols-5">
        <aside className="fig-card h-fit p-4 xl:col-span-1">
          <h3 className="mb-3 text-[14px] font-medium">Select Graphic</h3>
          {METRICS.map((m) => (
            <label key={m.id} className="mb-2 flex cursor-pointer items-center gap-2 text-[13px]">
              <span className={cn("grid size-4 place-items-center rounded border", active[m.id] ? "border-brand-600 bg-brand-600" : "border-neutral-300")}>
                {active[m.id] && <Check size={10} weight="bold" className="text-white" />}
              </span>
              <input type="checkbox" className="sr-only" checked={active[m.id]} onChange={() => setActive((p) => ({ ...p, [m.id]: !p[m.id] }))} />
              {m.label}
            </label>
          ))}
        </aside>
        <section className="fig-card p-4 xl:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-[16px] font-medium">Performance Graphic</h3>
              <p className="text-[12px] text-ui-muted">Annual figures held across a clock window · not live</p>
            </div>
            <button type="button" onClick={() => setFilter(filter === "All" ? "Warning" : "All")} className="rounded-lg border border-neutral-300 px-2 py-1 text-[12px]">{filter}</button>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#ECEFF3" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#666D80", fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#666D80", fontSize: 10 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E4E7EE" }} />
                {METRICS.map((m) => active[m.id] && (
                  <Line key={m.id} type="stepAfter" dataKey={m.id} stroke={m.color} strokeWidth={1.5} dot={false} isAnimationActive={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="fig-card p-4 xl:col-span-2">
          <h3 className="text-[16px] font-medium">Assessment radar</h3>
          <p className="text-[12px] text-ui-muted">Explained share, SEC fit, recoverable, measures, tier — not vibration telemetry</p>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar}>
                <PolarGrid />
                <PolarAngleAxis dataKey="axis" tick={{ fontSize: 10, fill: "#666D80" }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                <Radar name="Cluster" dataKey="standard" stroke="#80A6EE" fill="#80A6EE" fillOpacity={0.15} />
                <Radar name="This unit" dataKey="current" stroke="#2B6BE2" fill="#2B6BE2" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
      <section className="fig-card overflow-hidden">
        <div className="flex items-center justify-between p-4">
          <div>
            <h3 className="text-[16px] font-medium">Energy on the MACC</h3>
            <p className="text-[12px] text-ui-muted">Recoverable kWh from measures on this node</p>
          </div>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="border-y border-neutral-200 bg-neutral-50">
              {["Measure", "Energy (kWh)", "Saving", "Payback", "Status"].map((h) => (
                <th key={h} className="px-4 py-2 text-[11px] font-medium uppercase tracking-wide text-ui-muted">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {measures.map((m) => (
              <tr key={m.key} className="border-b border-neutral-200 last:border-0">
                <td className="px-4 py-3 text-[13px] font-medium">{m.label}</td>
                <td className="px-4 py-3 text-[13px]">{m.energyKwh ? fmtInt(m.energyKwh) : "—"}</td>
                <td className="px-4 py-3 text-[13px]">{fmtInr(m.annualSaving)}</td>
                <td className="px-4 py-3 text-[13px]">{m.paybackMonths.toFixed(1)} mo</td>
                <td className="px-4 py-3"><Pill tone={m.paysForItself ? "ok" : "leaking"}>{m.paysForItself ? "Pays back" : "Does not"}</Pill></td>
              </tr>
            ))}
            {measures.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-[13px] text-ui-muted">No MACC row on this node.</td></tr>
            )}
          </tbody>
        </table>
      </section>
      <p className="text-[12px] text-ui-muted">Explained share of the bill is {explainedShare.current}% now, {explainedShare.afterBundle}% after the bundle. {fmtPct(unit.kwh / Math.max(a.closure.attributableKwh, 1))} is this unit of attributable.</p>
    </>
  );
}

type MachineInsight = { body: string; bullets: string[]; source?: string };

function MachineAIInsight({ unit, onAdvisor }: { unit: PlantUnit; onAdvisor: () => void }) {
  const [insight, setInsight] = useState<MachineInsight | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    get<MachineInsight>(`/advisor/machine-insight/${encodeURIComponent(unit.id)}?facility_id=fac-001`)
      .then((r) => { setInsight(r); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  }, [unit.id]);

  return (
    <section className="fig-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkle size={14} weight="fill" className="text-brand-600" />
          <h3 className="text-[14px] font-semibold text-black">AI Insight</h3>
          <span className="rounded-full bg-brand-50 px-1.5 py-0.5 text-[9px] font-bold text-brand-600">AI</span>
        </div>
        <button type="button" onClick={onAdvisor} className="fig-iconbtn-sm" aria-label="Open full advisor">
          <ArrowSquareOut size={14} />
        </button>
      </div>
      {loading ? (
        <div className="flex items-center gap-2 py-3 text-[13px] text-ui-muted">
          <CircleNotch size={14} className="animate-spin" /> Analysing…
        </div>
      ) : error ? (
        <p className="text-[12px] text-ui-muted">AI insight unavailable — is the backend running?</p>
      ) : insight ? (
        <div className="space-y-2">
          <p className="text-[13px] leading-relaxed text-black">{insight.body}</p>
          {insight.bullets.length > 0 && (
            <ul className="space-y-1">
              {insight.bullets.map((b, i) => (
                <li key={i} className="flex gap-2 text-[12px] text-black">
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-brand-400" />
                  {b}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <p className="text-[12px] text-ui-muted">No AI insight available for this machine.</p>
      )}
    </section>
  );
}

function Stat({ icon: Icon, title, sub, value }: { icon: typeof Waveform; title: string; sub: string; value: string }) {
  return (
    <div className="fig-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="fig-tile size-8"><Icon size={16} /></span>
        <div>
          <h3 className="text-[14px] font-medium">{title}</h3>
          <p className="text-[11px] text-ui-muted">{sub}</p>
        </div>
      </div>
      <p className="text-[22px] font-medium text-black">{value}</p>
    </div>
  );
}

function ShareGauge({ value }: { value: number }) {
  const t = Math.min(1, Math.max(0, value / 100));
  return (
    <svg viewBox="0 0 200 110" className="mt-2 h-28 w-full">
      <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#ECEFF3" strokeWidth="16" strokeLinecap="round" />
      <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#2B6BE2" strokeWidth="16" strokeLinecap="round" strokeDasharray={`${t * 251} 251`} />
    </svg>
  );
}

function MiniGauge({ title, value, unit, color, t }: { title: string; value: string; unit: string; color: string; t: number }) {
  return (
    <div className="fig-card flex items-end justify-between p-4">
      <div>
        <p className="text-[14px] font-medium">{title}</p>
        <svg viewBox="0 0 100 50" className="mt-2 h-10 w-20">
          <path d="M 10 48 A 40 40 0 0 1 90 48" fill="none" stroke="#ECEFF3" strokeWidth="10" strokeLinecap="round" />
          <path d="M 10 48 A 40 40 0 0 1 90 48" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${Math.min(1, t) * 126} 126`} />
        </svg>
      </div>
      <p className="text-right">
        <span className="text-[20px] font-medium">{value}</span>
        {unit && <span className="ml-1 text-[12px] text-ui-muted">{unit}</span>}
      </p>
    </div>
  );
}
