import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft, ArrowUpRight, Check, CheckCircle, DownloadSimple,
  FadersHorizontal, Lightning, Medal, SlidersHorizontal, Thermometer,
  Sparkle, Warning, Waveform, XCircle,
} from "@phosphor-icons/react";
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FigSelect } from "@/components/chrome/FigSelect";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/ui/pill";
import { EsgAnalysisModal } from "@/components/reports/EsgAnalysisModal";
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

        {reportView === "esg" ? <EsgAuditPanel a={a} /> : (
        <>
        {selected && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Gauge title="Demand" subtitle="Attributable" value={formatMetric("demand", metricValue(selected.id, "demand", a))} unit={selected.plant?.kwhDisplay === "unmeasured" ? "" : "kWh"} max={a.closure.attributableKwh} raw={metricValue(selected.id, "demand", a)} color="#2B6BE2" icon={Waveform} />
            <Gauge title="Share" subtitle="Of attributable" value={formatMetric("share", metricValue(selected.id, "share", a))} unit="%" max={100} raw={metricValue(selected.id, "share", a)} color="#F5A623" icon={Lightning} />
            <Gauge title="SEC" subtitle="Facility figure" value={formatMetric("sec", metricValue(selected.id, "sec", a))} unit="kWh/t" max={2000} raw={metricValue(selected.id, "sec", a)} color="#146E3C" icon={Thermometer} />
            <Gauge title="₹ at stake" subtitle="MACC on this node" value={formatMetric("saving", metricValue(selected.id, "saving", a))} unit="" max={a.bundle.annualSaving} raw={metricValue(selected.id, "saving", a)} color="#E11D48" icon={SlidersHorizontal} />
          </div>
        )}

        <div className="flex flex-col gap-4 xl:flex-row">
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
        </section>
        </>)}
      </div>
    </DashboardLayout>
  );
}

function EsgAuditPanel({ a }: { a: ReturnType<typeof useAssessment> }) {
  const [aiOpen, setAiOpen] = useState(false);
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
  const benchmarkGap = benchmark && sec ? (((sec - benchmark) / benchmark) * 100).toFixed(1) : null;

  const disclosures = [
    { code: "S1", label: "Scope 1", sub: "Direct — fuel combustion", ok: scope1Lines.length > 0, detail: scope1Lines.length > 0 ? scope1Lines.map((l) => `${l.source}: ${l.t.toFixed(1)} t`).join(" · ") : "No fuel lines found" },
    { code: "S2", label: "Scope 2", sub: "Energy indirect — grid electricity", ok: scope2 != null, detail: scope2 ? `${scope2.t.toFixed(1)} tCO₂e` : "No electricity line" },
    { code: "EI", label: "Energy Intensity", sub: "Specific energy consumption", ok: sec != null, detail: sec ? `${sec.toFixed(0)} kWh / t` : "Not computed" },
    { code: "GI", label: "GHG Intensity", sub: "Per unit of product output", ok: intensityKgPerT != null, detail: intensityKgPerT ? `${intensityKgPerT} kg CO₂e / t` : "Output tonnage not set" },
    { code: "EC", label: "Conservation Target", sub: "vs sector benchmark", ok: benchmark != null && sec != null, detail: benchmarkGap ? `${benchmarkGap}% above benchmark` : "Benchmark not set" },
    { code: "G1", label: "GRI 305-1", sub: "Direct (Scope 1)", ok: scope1Lines.length > 0, detail: scope1Lines.length > 0 ? "Reported" : "Missing" },
    { code: "G2", label: "GRI 305-2", sub: "Energy indirect (Scope 2)", ok: scope2 != null, detail: scope2 ? "Reported" : "Missing" },
    { code: "G4", label: "GRI 305-4", sub: "GHG intensity", ok: intensityKgPerT != null, detail: intensityKgPerT ? "Reported" : "Missing" },
  ];

  const schemes = [
    { code: "ADE", name: "ADEETIE", authority: "BEE / MNRE", eligible: adeetieEligible, detail: adeetieEligible ? `Payback ${paybackMonths.toFixed(1)} mo — within 36 mo window` : `${paybackMonths.toFixed(1)} mo payback exceeds 36 mo limit`, desc: "Capital grant for energy efficiency in SMEs" },
    { code: "SID", name: "SIDBI Green", authority: "SIDBI", eligible: sidbEligible, detail: sidbEligible ? `Payback ${paybackMonths.toFixed(1)} mo — within 60 mo window` : "Payback exceeds 60-month scheme window", desc: "Concessional loan for EE capex" },
    { code: "GDA", name: "GEDA", authority: "Gujarat EDA", eligible: gedaEligible, detail: gedaEligible ? `SEC ${sec?.toFixed(0)} kWh/t > benchmark — qualifies` : "SEC at or below benchmark; verify Gujarat jurisdiction", desc: "State subsidy on solar/efficiency capex" },
    { code: "CBM", name: "CBAM", authority: "EU Commission", eligible: cbamExposed, detail: cbamExposed ? `Scope 2: ${scope2!.t.toFixed(1)} tCO₂e — declaration required for EU export` : "No Scope 2 line — verify electricity use", desc: "Carbon border adjustment on EU exports" },
  ];

  const passed = disclosures.filter((d) => d.ok).length;
  const score = Math.round((passed / disclosures.length) * 100);
  const scoreColor = score >= 80 ? "#16a34a" : score >= 50 ? "#d97706" : "#dc2626";
  const eligibleCount = schemes.filter((s) => s.eligible).length;

  return (
    <div className="flex flex-col gap-4 pb-10">
      <EsgAnalysisModal open={aiOpen} onClose={() => setAiOpen(false)} />

      {/* ── Header strip ─────────────────────────────────────────────── */}
      <div className="fig-card overflow-hidden">
        <div className="grid gap-0 sm:grid-cols-[auto_1fr_auto]">
          {/* Score ring */}
          <div className="flex flex-col items-center justify-center border-b border-neutral-100 px-8 py-6 sm:border-b-0 sm:border-r">
            <div className="relative size-24">
              <svg viewBox="0 0 96 96" className="-rotate-90 size-full">
                <circle cx="48" cy="48" r="40" fill="none" stroke="#F3F4F6" strokeWidth="10" />
                <circle cx="48" cy="48" r="40" fill="none" stroke={scoreColor} strokeWidth="10"
                  strokeDasharray={`${251.2 * (score / 100)} 251.2`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[22px] font-bold leading-none" style={{ color: scoreColor }}>{score}%</span>
                <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-widest text-neutral-400">ready</span>
              </div>
            </div>
            <p className="mt-2 text-center text-[11px] font-medium text-neutral-500">{passed}/{disclosures.length} disclosures</p>
          </div>

          {/* Facility identity */}
          <div className="flex flex-col justify-center px-6 py-6">
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-neutral-400">ESG Audit</div>
            <h3 className="text-[22px] font-semibold leading-tight text-black">{facilityName}</h3>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {[
                { v: `${totalT.toFixed(0)} t`, l: "Scope 1+2 CO₂e / yr" },
                { v: intensityKgPerT ? `${intensityKgPerT} kg` : "—", l: "CO₂e / t output" },
                { v: sec ? `${sec.toFixed(0)} kWh/t` : "—", l: "Energy intensity (SEC)" },
                { v: benchmarkGap ? `+${benchmarkGap}%` : "—", l: "vs sector benchmark" },
              ].map(({ v, l }) => (
                <div key={l}>
                  <p className="text-[16px] font-semibold text-black">{v}</p>
                  <p className="text-[10px] text-neutral-400">{l}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Scheme count + AI analysis */}
          <div className="flex flex-col items-center justify-center gap-3 border-l border-neutral-100 px-8 py-6">
            <div className="flex flex-col items-center">
              <span className="text-[36px] font-bold text-black leading-none">{eligibleCount}</span>
              <span className="text-[11px] text-neutral-400">of {schemes.length}</span>
              <span className="mt-1 text-[11px] font-medium text-neutral-600">schemes eligible</span>
            </div>
            <Button variant="primary" size="small" onClick={() => setAiOpen(true)}>
              <Sparkle size={14} weight="fill" /> AI analysis
            </Button>
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-[3px] w-full bg-neutral-100">
          <div className="h-full transition-all" style={{ width: `${score}%`, backgroundColor: scoreColor }} />
        </div>
      </div>

      {/* ── Disclosure table + Schemes ───────────────────────────────── */}
      <div className="grid gap-4 xl:grid-cols-[3fr_2fr]">

        {/* Disclosure table */}
        <div className="fig-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
            <div>
              <h4 className="text-[14px] font-semibold text-black">Disclosure Checklist</h4>
              <p className="text-[11px] text-neutral-400">BRSR Section C Principle 6 · GRI 305</p>
            </div>
            <div className="flex gap-2 text-[11px]">
              <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                <CheckCircle size={11} weight="fill" /> {passed} met
              </span>
              {passed < disclosures.length && (
                <span className="flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 font-semibold text-red-600">
                  <XCircle size={11} weight="fill" /> {disclosures.length - passed} gap
                </span>
              )}
            </div>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-100 bg-neutral-50/60">
                <th className="px-5 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wide text-neutral-400">Standard</th>
                <th className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wide text-neutral-400">Status</th>
                <th className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wide text-neutral-400">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {disclosures.map((d) => (
                <tr key={d.code} className={`${d.ok ? "" : "bg-red-50/30"}`}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-[9px] font-bold ${d.ok ? "bg-emerald-100 text-emerald-800" : "bg-neutral-100 text-neutral-500"}`}>{d.code}</span>
                      <div>
                        <p className="text-[12px] font-semibold text-black">{d.label}</p>
                        <p className="text-[10px] text-neutral-400">{d.sub}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    {d.ok
                      ? <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700"><CheckCircle size={13} weight="fill" /> Met</span>
                      : <span className="inline-flex items-center gap-1 text-[11px] font-medium text-red-500"><XCircle size={13} weight="fill" /> Gap</span>}
                  </td>
                  <td className="px-3 py-3 text-[11px] text-neutral-500">{d.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Schemes */}
        <div className="fig-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
            <div>
              <h4 className="text-[14px] font-semibold text-black">Scheme Eligibility</h4>
              <p className="text-[11px] text-neutral-400">Derived from assessment — verify jurisdiction</p>
            </div>
            <Medal size={18} className="text-amber-500" weight="fill" />
          </div>
          <div className="flex flex-col divide-y divide-neutral-50">
            {schemes.map((s) => (
              <div key={s.code} className={`flex gap-3 px-5 py-4 ${s.eligible ? "bg-white" : "bg-neutral-50/50"}`}>
                <div className={`mt-0.5 flex size-8 shrink-0 flex-col items-center justify-center rounded-lg text-[9px] font-bold ${s.eligible ? "bg-emerald-100 text-emerald-800" : "bg-neutral-100 text-neutral-400"}`}>
                  {s.code}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[13px] font-semibold text-black">{s.name}</p>
                      <p className="text-[10px] text-neutral-400">{s.authority}</p>
                    </div>
                    <span className={`mt-0.5 shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${s.eligible ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                      {s.eligible ? "Eligible" : "Review"}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-neutral-400">{s.desc}</p>
                  <p className="mt-1.5 text-[11px] font-medium text-black">{s.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-neutral-100 px-5 py-3">
            <p className="text-[10px] leading-relaxed text-neutral-400">Eligibility is computed from assessment figures only. Verify current scheme window and jurisdiction before applying. Facility: {facilityName}.</p>
          </div>
        </div>
      </div>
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
