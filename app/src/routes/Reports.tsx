import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft, ArrowUpRight, CaretLeft, CaretRight, Check, DownloadSimple,
  FadersHorizontal, Lightning, SlidersHorizontal, Thermometer, Waveform,
} from "@phosphor-icons/react";
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FigSelect } from "@/components/chrome/FigSelect";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/ui/pill";
import { cn } from "@/lib/utils";
import { assessment, fmtInt } from "@/data/assessment";
import {
  METRICS, addDays, formatMetric, fmtDateShort, metricValue, seriesFor,
  statusTone, trendUnits, unitRow, type MetricId,
} from "@/data/period";

const UNITS = trendUnits();

export default function Reports() {
  const [params, setParams] = useSearchParams();
  const unitParam = params.get("unit");
  const selected = UNITS.find((u) => u.id === unitParam) ?? null;

  const [unitId, setUnitId] = useState(selected?.id ?? UNITS[0].id);
  const [granularity, setGranularity] = useState<"Daily" | "Weekly" | "Monthly">("Monthly");
  const [dateStart, setDateStart] = useState(new Date("2025-07-01"));
  const [active, setActive] = useState<Record<MetricId, boolean>>({
    demand: true, share: false, sec: true, emissions: true, saving: false,
  });
  const [chartFilter, setChartFilter] = useState("All");
  const [tableFilter, setTableFilter] = useState("All");
  const [chartOpen, setChartOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [layersOpen, setLayersOpen] = useState(false);

  const ticks = granularity === "Monthly" ? 12 : granularity === "Weekly" ? 7 : 14;
  const dateEnd = addDays(dateStart, granularity === "Monthly" ? 364 : granularity === "Weekly" ? 6 : 13);
  const focusId = selected?.id ?? unitId;

  const chartData = useMemo(() => {
    const base = seriesFor(focusId, "demand", dateStart, ticks);
    return base.map((p, i) => {
      const t = addDays(dateStart, granularity === "Monthly" ? i * 30 : i);
      return {
        label: granularity === "Monthly"
          ? t.toLocaleString("en-GB", { month: "short" })
          : p.label,
        demand: metricValue(focusId, "demand") / (granularity === "Monthly" ? 12 : granularity === "Weekly" ? 52 : 365),
        share: metricValue(focusId, "share"),
        sec: metricValue(focusId, "sec"),
        emissions: metricValue(focusId, "emissions") / (granularity === "Monthly" ? 12 : 365),
        saving: metricValue(focusId, "saving") / (granularity === "Monthly" ? 12 : 365),
      };
    });
  }, [focusId, dateStart, ticks, granularity]);

  const rows = UNITS.map(unitRow).filter((r) => tableFilter === "All" || r.status === tableFilter);
  const measures = assessment.macc.filter((m) => !selected || m.nodeId === selected.id || selected.id === "fac-001");

  const exportCsv = () => {
    const header = "Unit,Name,Demand_kWh,Share_pct,SEC_kWh_t,Emissions_t,Saving_INR,Status";
    const body = rows.map((r) =>
      [r.label, r.name, r.demand, r.share.toFixed(1), r.sec, r.emissions.toFixed(2), r.saving, r.status].join(","),
    ).join("\n");
    const blob = new Blob([`${header}\n${body}\n`], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = selected ? `greenarc-${selected.label}.csv` : "greenarc-compliance.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const gaugeUnit = selected ?? UNITS.find((u) => u.id === unitId)!;

  return (
    <DashboardLayout
      title={selected ? selected.label : "Compliance Report"}
      subtitle="Annual assessment allocated across the window · export is the same figures"
    >
      <div className="flex flex-col gap-4 pb-10">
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
            {!selected && (
              <div className="flex rounded-xl border border-neutral-300 bg-white p-1">
                {(["Daily", "Weekly", "Monthly"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGranularity(g)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-[13px] font-medium",
                      granularity === g ? "bg-brand-600 text-white" : "text-ui-muted hover:text-black",
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
            )}
            <div className="flex h-10 items-center gap-1 rounded-xl border border-neutral-300 bg-white px-2">
              <button type="button" className="grid size-7 place-items-center text-neutral-700" onClick={() => setDateStart((d) => addDays(d, -30))} aria-label="Previous">
                <CaretLeft size={16} />
              </button>
              <span className="min-w-[10rem] px-1 text-center text-[13px] font-medium">
                {fmtDateShort(dateStart)} – {fmtDateShort(dateEnd)}
              </span>
              <button type="button" className="grid size-7 place-items-center text-neutral-700" onClick={() => setDateStart((d) => addDays(d, 30))} aria-label="Next">
                <CaretRight size={16} />
              </button>
            </div>
            <Button variant="primary" size="small" className="gap-2" onClick={exportCsv}>
              <DownloadSimple size={14} /> Export
            </Button>
          </div>
        </div>

        {selected && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Gauge title="Demand" subtitle="Attributable" value={formatMetric("demand", metricValue(selected.id, "demand"))} unit={selected.plant ? selected.plant.kwhDisplay === "unmeasured" ? "" : "kWh" : "kWh"} max={assessment.closure.attributableKwh} raw={metricValue(selected.id, "demand")} color="#2B6BE2" icon={Waveform} />
            <Gauge title="Share" subtitle="Of attributable" value={formatMetric("share", metricValue(selected.id, "share"))} unit="%" max={100} raw={metricValue(selected.id, "share")} color="#F5A623" icon={Lightning} />
            <Gauge title="SEC" subtitle="Facility figure" value={formatMetric("sec", metricValue(selected.id, "sec"))} unit="kWh/t" max={2000} raw={metricValue(selected.id, "sec")} color="#146E3C" icon={Thermometer} />
            <Gauge title="₹ at stake" subtitle="MACC on this node" value={formatMetric("saving", metricValue(selected.id, "saving"))} unit="" max={assessment.bundle.annualSaving} raw={metricValue(selected.id, "saving")} color="#E11D48" icon={SlidersHorizontal} />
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
                <p className="text-[12px] text-ui-muted">{fmtDateShort(dateStart)} – {fmtDateShort(dateEnd)} · allocated annual figures</p>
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
                {gaugeUnit.label} · {gaugeUnit.name}. Toggles above choose which published series to draw. {chartFilter !== "All" ? `Chart filter is ${chartFilter} (applies to the table).` : ""}
              </p>
            )}
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 8 }}>
                  <CartesianGrid vertical={false} stroke="#ECEFF3" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#666D80", fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#666D80", fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E4E7EE" }} />
                  {METRICS.map((m) => active[m.id] && (
                    <Line key={m.id} type="stepAfter" dataKey={m.id} stroke={m.color} strokeWidth={1.5} dot={false} isAnimationActive={false} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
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

        <section className="fig-card overflow-hidden">
          <div className="flex items-center justify-between p-5 pb-3">
            <div>
              <h2 className="text-[18px] font-medium text-black">Performance Report</h2>
              <p className="text-[12px] text-ui-muted">
                {selected ? `${selected.label} · MACC rows from the engine` : `${fmtDateShort(dateStart)} – ${fmtDateShort(dateEnd)}`}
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
                <div className="absolute right-0 top-12 z-10 w-36 overflow-hidden rounded-xl border border-neutral-300 bg-white py-1 shadow-xl">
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
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead>
                  <tr className="border-y border-neutral-200 bg-neutral-50">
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
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead>
                  <tr className="border-y border-neutral-200 bg-neutral-50">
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
      </div>
    </DashboardLayout>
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
