import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft, ArrowUpRight, Check, CheckCircle, DownloadSimple,
  FadersHorizontal, Lightning, SlidersHorizontal, Thermometer, Warning, Waveform, XCircle,
} from "@phosphor-icons/react";
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FigSelect } from "@/components/chrome/FigSelect";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/ui/pill";
import { cn } from "@/lib/utils";
import { useAssessment } from "@/api/assessment";
import { useHistory, type Snapshot } from "@/api/history";
import { fmtInt } from "@/data/assessment";
import {
  METRICS, formatMetric, fmtStamp, metricValue, snapshotValue, statusTone, trendUnits,
  unitRow, type MetricId,
} from "@/data/period";

type Granularity = "Every" | "Daily" | "Weekly";

/** Keep the last snapshot per bucket, so a day of edits reads as one point. */
function bucketed(history: Snapshot[], g: Granularity): Snapshot[] {
  if (g === "Every") return history;
  const keyOf = (s: Snapshot) => {
    const d = new Date(s.createdAt);
    if (g === "Daily") return d.toISOString().slice(0, 10);
    const week = new Date(d);
    week.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return week.toISOString().slice(0, 10);
  };
  const last = new Map<string, Snapshot>();
  for (const s of history) last.set(keyOf(s), s);
  return [...last.values()];
}

export default function Reports() {
  const [params, setParams] = useSearchParams();
  const a = useAssessment();
  const history = useHistory();
  const UNITS = useMemo(() => trendUnits(a), [a]);
  const unitParam = params.get("unit");
  const selected = UNITS.find((u) => u.id === unitParam) ?? null;

  const [unitId, setUnitId] = useState(selected?.id ?? a.facility.id);
  const [granularity, setGranularity] = useState<Granularity>("Every");
  const [active, setActive] = useState<Record<MetricId, boolean>>({
    demand: true, share: false, sec: true, emissions: true, saving: false,
  });
  const [chartFilter, setChartFilter] = useState("All");
  const [tableFilter, setTableFilter] = useState("All");
  const [chartOpen, setChartOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [layersOpen, setLayersOpen] = useState(false);
  const [reportView, setReportView] = useState<"trend" | "esg">("trend");

  const focusId = selected?.id ?? unitId;
  const points = useMemo(() => bucketed(history, granularity), [history, granularity]);

  const chartData = useMemo(
    () => points.map((s) => {
      const row: Record<string, string | number | undefined> = { label: fmtStamp(s.createdAt), trigger: s.trigger };
      for (const m of METRICS) {
        const v = snapshotValue(s, focusId, m.id, a);
        row[m.id] = v === null ? undefined : v;
      }
      return row;
    }),
    [points, focusId, a],
  );

  const rows = UNITS.map((u) => unitRow(u, a)).filter((r) => tableFilter === "All" || r.status === tableFilter);
  const measures = a.macc.filter((m) => !selected || m.nodeId === selected.id || selected.id === a.facility.id);
  const gaugeUnit = selected ?? UNITS.find((u) => u.id === unitId) ?? UNITS[0];
  const first = points[0]?.createdAt;
  const last = points[points.length - 1]?.createdAt;

  const exportCsv = () => {
    const header = "Unit,Name,Demand_kWh,Share_pct,SEC_kWh_t,Emissions_t,Saving_INR,Status";
    const body = rows.map((r) =>
      [r.label, r.name, r.demand, r.share.toFixed(1), r.sec, r.emissions.toFixed(2), r.saving, r.status].join(","),
    ).join("\n");
    const blob = new Blob([`${header}\n${body}\n`], { type: "text/csv" });
    const el = document.createElement("a");
    el.href = URL.createObjectURL(blob);
    el.download = selected ? `greenarc-${selected.label}.csv` : "greenarc-compliance.csv";
    el.click();
    URL.revokeObjectURL(el.href);
  };

  return (
    <DashboardLayout
      title={selected ? selected.label : "Compliance Report"}
      subtitle={a.id ? `Latest assessment ${a.id.slice(0, 8)} · export is the same figures` : "Offline snapshot · export is the same figures"}
    >
      <div className="flex flex-col gap-4 pb-4 flex-1 min-h-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {selected ? (
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setParams({})} className="fig-iconbtn-sm" aria-label="Back">
                <ArrowLeft size={16} />
              </button>
              <h2 className="text-[18px] font-medium text-black">{selected.label}</h2>
            </div>
          ) : (
            <FigSelect
              ariaLabel="Select unit"
              value={unitId}
              onChange={setUnitId}
              options={UNITS.map((u) => ({ id: u.id, label: u.label, hint: u.name }))}
            />
          )}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-neutral-100 p-1 mr-2">
              {(["trend", "esg"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setReportView(v)}
                  className={cn(
                    "rounded-lg px-4 py-1.5 text-[13px] font-medium capitalize",
                    reportView === v ? "bg-brand-600 text-white" : "text-ui-muted hover:text-black",
                  )}
                >
                  {v === "trend" ? "Trend & MACC" : "ESG Audit"}
                </button>
              ))}
            </div>
            <div className={cn("flex rounded-xl border border-neutral-300 bg-white p-1", reportView === "esg" && "opacity-40 pointer-events-none")}>
              {(["Every", "Daily", "Weekly"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGranularity(g)}
                  title={g === "Every" ? "Every assessment" : `Last assessment per ${g === "Daily" ? "day" : "week"}`}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-[13px] font-medium",
                    granularity === g ? "bg-brand-600 text-white" : "text-ui-muted hover:text-black",
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
            <span className="min-w-[10rem] px-1 text-center text-[13px] font-medium">
              {first && last ? `${fmtStamp(first)} – ${fmtStamp(last)}` : "No assessments yet"}
            </span>
            <Button variant="primary" size="small" className="gap-2" onClick={exportCsv}>
              <DownloadSimple size={14} /> Export
            </Button>
          </div>
        </div>

        {reportView === "esg" && <EsgAuditPanel a={a} />}
        {reportView === "trend" && selected && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Gauge title="Demand" subtitle="Attributable" value={formatMetric("demand", metricValue(selected.id, "demand", a))} unit={selected.plant?.kwhDisplay === "unmeasured" ? "" : "kWh"} max={a.closure.attributableKwh} raw={metricValue(selected.id, "demand", a)} color="#2B6BE2" icon={Waveform} />
            <Gauge title="Share" subtitle="Of attributable" value={formatMetric("share", metricValue(selected.id, "share", a))} unit="%" max={100} raw={metricValue(selected.id, "share", a)} color="#F5A623" icon={Lightning} />
            <Gauge title="SEC" subtitle="Facility figure" value={formatMetric("sec", metricValue(selected.id, "sec", a))} unit="kWh/t" max={2000} raw={metricValue(selected.id, "sec", a)} color="#146E3C" icon={Thermometer} />
            <Gauge title="₹ at stake" subtitle="MACC on this node" value={formatMetric("saving", metricValue(selected.id, "saving", a))} unit="" max={a.bundle.annualSaving} raw={metricValue(selected.id, "saving", a)} color="#E11D48" icon={SlidersHorizontal} />
          </div>
        )}

        {reportView === "trend" && <div className="flex flex-col gap-4 xl:flex-row">
          <aside className="fig-card h-fit w-full shrink-0 p-5 xl:w-[200px]">
            <h3 className="mb-4 text-[14px] font-medium text-black">Select Graphic</h3>
            <ul className="flex flex-col gap-3">
              {METRICS.map((m) => (
                <li key={m.id}>
                  <label className="flex cursor-pointer items-center gap-3">
                    <span className={cn(
                      "grid size-[18px] place-items-center rounded border",
                      active[m.id] ? "border-brand-600 bg-brand-600" : "border-neutral-300 bg-neutral-50",
                    )}>
                      {active[m.id] && <Check size={12} weight="bold" className="text-white" />}
                    </span>
                    <span className="text-[13px] font-medium text-black">{m.label}</span>
                    {!m.perUnit && focusId !== a.facility.id && <span className="text-[11px] text-ui-muted">facility</span>}
                    <input type="checkbox" className="sr-only" checked={active[m.id]} onChange={() => setActive((p) => ({ ...p, [m.id]: !p[m.id] }))} />
                  </label>
                </li>
              ))}
            </ul>
          </aside>

          <section className="fig-card min-h-[360px] flex-1 p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[18px] font-medium text-black">Performance Graphic</h2>
                <p className="text-[12px] text-ui-muted">{points.length} point{points.length === 1 ? "" : "s"} · one per assessment{granularity !== "Every" ? `, last per ${granularity === "Daily" ? "day" : "week"}` : ""}</p>
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <button type="button" onClick={() => setChartOpen((v) => !v)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-neutral-300 px-3 text-[12px] font-medium">
                    {chartFilter}
                  </button>
                  {chartOpen && (
                    <div className="absolute right-0 top-10 z-10 w-32 overflow-hidden rounded-xl border border-neutral-300 bg-white py-1 shadow-xl">
                      {["All", "Running", "Warning", "Unmeasured"].map((f) => (
                        <button key={f} type="button" className="block w-full px-3 py-2 text-left text-[12px] hover:bg-neutral-50" onClick={() => { setChartFilter(f); setChartOpen(false); }}>
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button type="button" onClick={() => setLayersOpen((v) => !v)} className="fig-iconbtn-sm" aria-label="Layers">
                  <SlidersHorizontal size={16} />
                </button>
              </div>
            </div>
            {layersOpen && (
              <p className="mb-3 text-[12px] text-ui-muted">
                {gaugeUnit.label} · {gaugeUnit.name}. Toggles choose which series to draw; a series the history does not carry for this unit is left blank. {chartFilter !== "All" ? `Chart filter is ${chartFilter} (applies to the table).` : ""}
              </p>
            )}
            <div className="relative h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 8 }}>
                  <CartesianGrid vertical={false} stroke="#ECEFF3" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#666D80", fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#666D80", fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E4E7EE" }} />
                  {METRICS.map((m) => active[m.id] && (
                    <Line key={m.id} type="stepAfter" dataKey={m.id} stroke={m.color} strokeWidth={1.5} dot={{ r: 2 }} isAnimationActive={false} connectNulls />
                  ))}
                </LineChart>
              </ResponsiveContainer>
              {points.length < 2 && (
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <p className="max-w-xs rounded-xl border border-neutral-300 bg-white/95 px-3 py-2 text-center text-[12px] text-ui-muted shadow-sm">
                    {points.length === 1 ? "One assessment so far. Edit a nameplate or add a bill to add a point." : "No history yet — the first assessment appears when the backend is reachable."}
                  </p>
                </div>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-4">
              {METRICS.map((m) => (
                <span key={m.id} className={cn("flex items-center gap-2 text-[12px]", !active[m.id] && "opacity-40")}>
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                  {m.label}
                </span>
              ))}
            </div>
          </section>
        </div>

        <section className="fig-card overflow-hidden flex flex-col flex-1 min-h-0">
          <div className="flex items-center justify-between p-5 pb-3">
            <div>
              <h2 className="text-[18px] font-medium text-black">Performance Report</h2>
              <p className="text-[12px] text-ui-muted">
                {selected ? `${selected.label} · MACC rows from the engine` : "Units on the latest assessment"}
              </p>
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setTableOpen((v) => !v)}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-[13px] font-medium",
                  tableFilter === "All" ? "border-neutral-300 hover:bg-neutral-50" : "border-brand-600 bg-ui-tint text-brand-600",
                )}
              >
                <FadersHorizontal size={16} /> {tableFilter === "All" ? "Filter" : tableFilter}
              </button>
              {tableOpen && (
                <div className="absolute right-0 top-12 z-30 w-36 overflow-hidden rounded-xl border border-neutral-300 bg-white py-1 shadow-xl">
                  {["All", "Running", "Warning", "Unmeasured"].map((f) => (
                    <button key={f} type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-neutral-50" onClick={() => { setTableFilter(f); setTableOpen(false); }}>
                      {f}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          {selected ? (
            <div className="flex-1 min-h-0 overflow-auto scrollbar-none">
              <table className="w-full min-w-[720px] text-left relative">
                <thead className="sticky top-0 bg-neutral-50 z-10 after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-neutral-200 before:absolute before:inset-x-0 before:top-0 before:border-t before:border-neutral-200">
                  <tr>
                    {["Measure", "Energy (kWh)", "Abatement (tCO₂e)", "Saving", "Payback", "Tier"].map((h) => (
                      <th key={h} className="px-4 py-3 text-[11px] font-medium uppercase tracking-wide text-ui-muted">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {measures.map((m) => (
                    <tr key={m.key} className="border-b border-neutral-200 last:border-0">
                      <td className="px-4 py-3 text-[13px] font-medium text-black">{m.label}</td>
                      <td className="px-4 py-3 text-[13px]">{m.energyKwh ? fmtInt(m.energyKwh) : "—"}</td>
                      <td className="px-4 py-3 text-[13px]">{m.t.toFixed(1)}</td>
                      <td className="px-4 py-3 text-[13px]">{formatMetric("saving", m.annualSaving)}</td>
                      <td className="px-4 py-3 text-[13px]">{m.paybackMonths.toFixed(1)} mo</td>
                      <td className="px-4 py-3 text-[13px]">{m.tier}</td>
                    </tr>
                  ))}
                  {measures.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-[13px] text-ui-muted">No MACC row on this node.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-auto scrollbar-none">
              <table className="w-full min-w-[900px] text-left relative">
                <thead className="sticky top-0 bg-neutral-50 z-10 after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-neutral-200 before:absolute before:inset-x-0 before:top-0 before:border-t before:border-neutral-200">
                  <tr>
                    {["Unit", "Demand (kWh)", "Share", "SEC (kWh/t)", "Emissions", "₹ at stake", "Status", ""].map((h) => (
                      <th key={h} className="px-4 py-3 text-[11px] font-medium uppercase tracking-wide text-ui-muted">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b border-neutral-200 last:border-0 hover:bg-neutral-50/60">
                      <td className="px-4 py-3 text-[13px] font-medium">{row.label}</td>
                      <td className="px-4 py-3 text-[13px]">{row.demand ? fmtInt(row.demand) : "unmeasured"}</td>
                      <td className="px-4 py-3 text-[13px]">{row.demand ? `${row.share.toFixed(1)}%` : "—"}</td>
                      <td className="px-4 py-3 text-[13px]">{fmtInt(row.sec)}</td>
                      <td className="px-4 py-3 text-[13px]">{formatMetric("emissions", row.emissions)}</td>
                      <td className="px-4 py-3 text-[13px]">{row.saving ? formatMetric("saving", row.saving) : "—"}</td>
                      <td className="px-4 py-3"><Pill tone={statusTone(row.status)}>{row.status}</Pill></td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setParams({ unit: row.id })}
                          className="inline-flex items-center gap-1 rounded-lg bg-ui-tint px-3 py-1 text-[13px] font-medium text-brand-600 hover:bg-brand-50"
                        >
                          View <ArrowUpRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>}
      </div>
    </DashboardLayout>
  );
}

function EsgAuditPanel({ a }: { a: ReturnType<typeof useAssessment> }) {
  const scope2 = a.emissions.lines.find((l) => l.source.toLowerCase().includes("electric")) ?? null;
  const scope1Lines = a.emissions.lines.filter((l) => !l.source.toLowerCase().includes("electric"));
  const totalT = a.emissions.baselineT;
  const outputT = a.facility.productOutput?.value ?? null;
  const intensityKgPerT = outputT ? ((totalT / outputT) * 1000).toFixed(1) : null;
  const paybackMonths = a.bundle.paybackMonths;
  const annualSaving = a.bundle.annualSaving;
  const capex = a.bundle.capex;
  const facilityName = a.facility.name;
  const sec = a.sec.value;
  const benchmark = a.sec.benchmark;

  const cbamExposed = scope2 != null && scope2.t > 0;
  const adeetieEligible = paybackMonths <= 36 && annualSaving > 0;
  const sidbEligible = capex > 0 && paybackMonths <= 60;
  const gedaEligible = sec != null && benchmark != null && sec > benchmark;

  const StatusIcon = ({ ok }: { ok: boolean }) =>
    ok ? <CheckCircle size={16} className="text-success-700" /> : <XCircle size={16} className="text-red-500" />;
  const WarnIcon = () => <Warning size={16} className="text-amber-500" />;

  const brsr = [
    { label: "Scope 1 emissions disclosed (fuel combustion)", ok: scope1Lines.length > 0, value: scope1Lines.length > 0 ? scope1Lines.map((l) => `${l.source}: ${l.t.toFixed(1)} tCO₂e`).join("; ") : "no non-electric lines" },
    { label: "Scope 2 emissions disclosed (grid electricity)", ok: scope2 != null, value: scope2 ? `${scope2.t.toFixed(1)} tCO₂e` : "no electricity line" },
    { label: "Energy intensity reported", ok: sec != null, value: sec ? `${sec.toFixed(0)} kWh/t` : "not yet computed" },
    { label: "GHG intensity per unit of output", ok: intensityKgPerT != null, value: intensityKgPerT ? `${intensityKgPerT} kg CO₂e/t output` : "output tonnage not set" },
    { label: "Energy conservation target (vs benchmark)", ok: benchmark != null && sec != null, value: benchmark && sec ? `${(((sec - benchmark) / benchmark) * 100).toFixed(1)}% above benchmark` : "benchmark not set" },
  ];

  const gri305 = [
    { label: "GRI 305-1 Direct (Scope 1)", ok: scope1 != null },
    { label: "GRI 305-2 Energy indirect (Scope 2)", ok: scope2 != null },
    { label: "GRI 305-4 GHG emissions intensity", ok: intensityKgPerT != null },
  ];

  const schemes = [
    {
      name: "ADEETIE (BEE/MNRE)",
      eligible: adeetieEligible,
      reason: adeetieEligible
        ? `Payback ${paybackMonths.toFixed(1)} mo ≤ 36 mo; annual saving in bundle`
        : `Payback ${paybackMonths.toFixed(1)} mo exceeds 36 mo threshold`,
      desc: "Energy efficiency capital grant for SMEs. Requires PAT-equivalent baseline.",
    },
    {
      name: "SIDBI Green Finance",
      eligible: sidbEligible,
      reason: sidbEligible
        ? `Capex and payback (${paybackMonths.toFixed(1)} mo) within scheme window`
        : "Payback exceeds 60-month scheme window",
      desc: "Concessional loans for energy efficiency capex.",
    },
    {
      name: "GEDA (Gujarat Energy Development Agency)",
      eligible: gedaEligible,
      reason: gedaEligible
        ? `Facility SEC ${sec?.toFixed(0)} kWh/t exceeds benchmark — efficiency project qualifies`
        : "SEC at or below benchmark; verify Gujarat jurisdiction",
      desc: "State subsidy on solar/efficiency capex for Gujarat facilities.",
    },
    {
      name: "CBAM (EU Carbon Border Adjustment)",
      eligible: cbamExposed,
      reason: cbamExposed
        ? `Scope 2 emissions ${scope2!.t.toFixed(1)} tCO₂e present — declaration required if exporting to EU`
        : "No Scope 2 line found; verify electricity consumption",
      desc: "Applies on export of goods to EU. Declaration uses direct + indirect emissions per tonne product.",
    },
  ];

  return (
    <div className="flex flex-col gap-6 pb-10">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="fig-card p-5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-ui-muted">Total Emissions</p>
          <p className="mt-1 text-[28px] font-medium text-black">{totalT.toFixed(1)}</p>
          <p className="text-[12px] text-ui-muted">tCO₂e / yr · baseline</p>
        </div>
        <div className="fig-card p-5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-ui-muted">GHG Intensity</p>
          <p className="mt-1 text-[28px] font-medium text-black">{intensityKgPerT ?? "—"}</p>
          <p className="text-[12px] text-ui-muted">kg CO₂e / t output</p>
        </div>
        <div className="fig-card p-5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-ui-muted">Energy Intensity</p>
          <p className="mt-1 text-[28px] font-medium text-black">{sec ? sec.toFixed(0) : "—"}</p>
          <p className="text-[12px] text-ui-muted">kWh / t · vs {benchmark ? benchmark.toFixed(0) : "?"} kWh/t benchmark</p>
        </div>
      </div>

      <section className="fig-card p-5">
        <h3 className="mb-4 text-[16px] font-semibold text-black">BRSR Disclosure Checklist</h3>
        <p className="mb-4 text-[12px] text-ui-muted">SEBI Business Responsibility &amp; Sustainability Report — Section C, Principle 6. Figures from assessment.</p>
        <div className="flex flex-col gap-3">
          {brsr.map((item) => (
            <div key={item.label} className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3">
              <StatusIcon ok={item.ok} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-black">{item.label}</p>
                <p className="text-[12px] text-ui-muted">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="fig-card p-5">
        <h3 className="mb-2 text-[16px] font-semibold text-black">GRI 305 — Emissions</h3>
        <p className="mb-4 text-[12px] text-ui-muted">Global Reporting Initiative standard for GHG disclosure.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {gri305.map((item) => (
            <div key={item.label} className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-[13px] font-medium ${item.ok ? "border-success-200 bg-success-50 text-success-700" : "border-neutral-200 bg-neutral-50 text-neutral-500"}`}>
              <StatusIcon ok={item.ok} />
              {item.label}
            </div>
          ))}
        </div>
      </section>

      <section className="fig-card p-5">
        <h3 className="mb-2 text-[16px] font-semibold text-black">Scheme &amp; Subsidy Eligibility</h3>
        <p className="mb-4 text-[12px] text-ui-muted">Derived from assessment figures — confirm jurisdiction and current scheme window before applying.</p>
        <div className="flex flex-col gap-3">
          {schemes.map((s) => (
            <div key={s.name} className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-4">
              {s.eligible ? <CheckCircle size={18} className="mt-0.5 shrink-0 text-success-700" /> : <WarnIcon />}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-[14px] font-semibold text-black">{s.name}</p>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${s.eligible ? "bg-success-50 text-success-700" : "bg-amber-50 text-amber-700"}`}>
                    {s.eligible ? "Likely eligible" : "Review needed"}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-ui-muted">{s.desc}</p>
                <p className="mt-1 text-[12px] font-medium text-black">{s.reason}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[11px] text-ui-muted">* Eligibility is computed from assessment data only. Scheme rules, jurisdiction, and current window must be verified independently. Facility: {facilityName}.</p>
      </section>
    </div>
  );
}

function Gauge({
  title, subtitle, value, unit, max, raw, color, icon: Icon,
}: {
  title: string; subtitle: string; value: string; unit: string;
  max: number; raw: number; color: string; icon: typeof Waveform;
}) {
  const t = max > 0 ? Math.min(1, raw / max) : 0;
  return (
    <div className="fig-card relative flex h-[140px] flex-col p-4">
      <div className="flex items-start gap-2">
        <span className="fig-tile size-8"><Icon size={16} /></span>
        <div>
          <h3 className="text-[14px] font-medium text-black">{title}</h3>
          <p className="text-[11px] text-ui-muted">{subtitle}</p>
        </div>
      </div>
      <div className="mt-auto flex items-end justify-between">
        <svg viewBox="0 0 100 50" className="h-12 w-24">
          <path d="M 10 48 A 40 40 0 0 1 90 48" fill="none" stroke="#ECEFF3" strokeWidth="10" strokeLinecap="round" />
          <path d="M 10 48 A 40 40 0 0 1 90 48" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
            strokeDasharray={`${t * 126} 126`} />
        </svg>
        <div className="text-right">
          <span className="text-[22px] font-medium text-black">{value}</span>
          {unit && <span className="ml-1 text-[12px] text-ui-muted">{unit}</span>}
        </div>
      </div>
    </div>
  );
}
