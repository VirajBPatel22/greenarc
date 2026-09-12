import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight, CaretLeft, CaretRight, FadersHorizontal, SlidersHorizontal,
} from "@phosphor-icons/react";
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FigSelect } from "@/components/chrome/FigSelect";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/ui/pill";
import { cn } from "@/lib/utils";
import { fmtInt } from "@/data/assessment";
import {
  ASSESSMENT_NOTE, METRICS, RANGES, addDays, benchmarkValue, compareSeries,
  formatMetric, fmtDate, metricOf, seriesFor, statusTone, trendUnits, unitRow,
  type MetricId, type RangeKey,
} from "@/data/period";

const UNITS = trendUnits();

export default function Trend() {
  const navigate = useNavigate();
  const [unitId, setUnitId] = useState(UNITS[0].id);
  const [metricId, setMetricId] = useState<MetricId>("sec");
  const [rangeKey, setRangeKey] = useState<RangeKey>("1W");
  const [dateStart, setDateStart] = useState(new Date("2025-06-21"));
  const [a, setA] = useState(UNITS[1]?.id ?? UNITS[0].id);
  const [b, setB] = useState(UNITS[2]?.id ?? UNITS[0].id);
  const [draftA, setDraftA] = useState(a);
  const [draftB, setDraftB] = useState(b);
  const [compareOpen, setCompareOpen] = useState(false);
  const [showValue, setShowValue] = useState(true);
  const [showPrior, setShowPrior] = useState(true);
  const [layersOpen, setLayersOpen] = useState(false);
  const [filter, setFilter] = useState<"All" | "Warning" | "Unmeasured" | "Running">("All");
  const [filterOpen, setFilterOpen] = useState(false);

  const metric = metricOf(metricId);
  const days = RANGES[rangeKey];
  const dateEnd = addDays(dateStart, rangeKey === "1W" ? 6 : rangeKey === "1M" ? 29 : 180);
  const bench = benchmarkValue(metricId);

  const historical = useMemo(
    () => seriesFor(unitId, metricId, dateStart, Math.min(days, 14)),
    [unitId, metricId, dateStart, days],
  );
  const compared = useMemo(
    () => compareSeries(a, b, metricId, dateStart, Math.min(days, 7)),
    [a, b, metricId, dateStart, days],
  );
  const rows = UNITS.map(unitRow).filter((r) => filter === "All" || r.status === filter);
  const unit = UNITS.find((u) => u.id === unitId)!;
  const avg = historical[0]?.value ?? 0;
  const labelA = UNITS.find((u) => u.id === a)?.label ?? a;
  const labelB = UNITS.find((u) => u.id === b)?.label ?? b;

  return (
    <DashboardLayout
      title="Trend & Benchmark"
      subtitle="Engine assessment held across the window · not live telemetry"
    >
      <div className="flex flex-col gap-4 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <FigSelect
              ariaLabel="Select unit"
              value={unitId}
              onChange={setUnitId}
              options={UNITS.map((u) => ({ id: u.id, label: u.label, hint: u.name }))}
            />
            <FigSelect
              ariaLabel="Select metric"
              value={metricId}
              onChange={(id) => setMetricId(id as MetricId)}
              options={METRICS.map((m) => ({ id: m.id, label: m.label }))}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex h-10 items-center gap-1 rounded-xl border border-neutral-300 bg-white px-2">
              <button type="button" className="grid size-7 place-items-center text-neutral-700 hover:text-black" onClick={() => setDateStart((d) => addDays(d, -(rangeKey === "1W" ? 7 : 30)))} aria-label="Previous range">
                <CaretLeft size={16} />
              </button>
              <span className="min-w-[11.5rem] px-1 text-center text-[13px] font-medium text-black">
                {fmtDate(dateStart)} – {fmtDate(dateEnd)}
              </span>
              <button type="button" className="grid size-7 place-items-center text-neutral-700 hover:text-black" onClick={() => setDateStart((d) => addDays(d, rangeKey === "1W" ? 7 : 30))} aria-label="Next range">
                <CaretRight size={16} />
              </button>
            </div>
            <div className="flex overflow-hidden rounded-xl border border-neutral-300 bg-white">
              {(Object.keys(RANGES) as RangeKey[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRangeKey(r)}
                  className={cn(
                    "h-10 px-3 text-[13px] font-medium",
                    rangeKey === r ? "bg-brand-600 text-white" : "text-ui-muted hover:bg-neutral-50 hover:text-black",
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-5">
          <section className="fig-card relative p-5 xl:col-span-3">
            <div className="mb-1 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[18px] font-medium text-black">{metric.label} Historical</h2>
                <p className="text-[12px] text-ui-muted">{fmtDate(dateStart)} – {fmtDate(dateEnd)}</p>
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLayersOpen((v) => !v)}
                  className={cn("fig-iconbtn-sm", layersOpen && "border-brand-600 text-brand-600")}
                  aria-label="Chart layers"
                >
                  <SlidersHorizontal size={16} />
                </button>
                {layersOpen && (
                  <div className="absolute right-0 top-12 z-20 w-56 rounded-xl border border-neutral-300 bg-white p-3 shadow-xl">
                    <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-neutral-500">Layers</p>
                    <label className="flex items-center justify-between py-1.5 text-[13px]">
                      This assessment
                      <input type="checkbox" checked={showValue} onChange={() => setShowValue((v) => !v)} />
                    </label>
                    <label className="flex items-center justify-between py-1.5 text-[13px]">
                      {bench != null ? "Benchmark" : "Prior"}
                      <input type="checkbox" checked={showPrior} onChange={() => setShowPrior((v) => !v)} />
                    </label>
                    <p className="mt-2 text-[11px] text-ui-muted">{ASSESSMENT_NOTE}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="my-3 flex items-baseline gap-2">
              <span className="text-[32px] font-medium leading-none text-black">{formatMetric(metricId, avg)}</span>
              <span className="text-[13px] text-ui-muted">Avg {metric.unit} · {unit.label}</span>
            </div>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historical} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#ECEFF3" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#666D80", fontSize: 10 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#666D80", fontSize: 10 }} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      const row = payload[0].payload as { value: number; prior: number; high: number; low: number };
                      const delta = row.prior ? ((row.value - row.prior) / row.prior) * 100 : 0;
                      return (
                        <div className="rounded-xl border border-neutral-300 bg-white p-3 text-[12px] shadow-xl">
                          <p className="mb-2 font-medium text-black">{label}</p>
                          <p>This assessment · {formatMetric(metricId, row.value)} {metric.unit}</p>
                          <p className="text-ui-muted">Band {formatMetric(metricId, row.low)} – {formatMetric(metricId, row.high)}</p>
                          <p className={delta > 0 ? "mt-1 text-danger" : "mt-1 text-success-700"}>
                            {delta > 0 ? "↑" : "↓"} {Math.abs(delta).toFixed(1)}% vs benchmark
                          </p>
                        </div>
                      );
                    }}
                  />
                  {showPrior && bench != null && <ReferenceLine y={bench} stroke="#C8D7FA" strokeDasharray="4 4" />}
                  {showPrior && <Line type="monotone" dataKey="prior" name="Benchmark" stroke="#C8D7FA" strokeWidth={1.5} dot={false} />}
                  {showValue && (
                    <Line type="monotone" dataKey="value" name="This assessment" stroke="#2B6BE2" strokeWidth={2} dot={false} activeDot={{ r: 5, fill: "#2B6BE2", stroke: "#fff", strokeWidth: 2 }} />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex gap-4 text-[12px] text-ui-muted">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-brand-600" /> This assessment</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#C8D7FA]" /> Benchmark</span>
            </div>
          </section>

          <section className="fig-card relative p-5 xl:col-span-2">
            <div className="mb-4 flex items-start justify-between gap-2">
              <h2 className="text-[18px] font-medium text-black">{metric.label} Comparison</h2>
              <button
                type="button"
                onClick={() => { setDraftA(a); setDraftB(b); setCompareOpen((v) => !v); }}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-neutral-300 bg-white px-3 text-[12px] font-medium text-black hover:bg-neutral-50"
              >
                {labelA} vs {labelB}
              </button>
            </div>
            {compareOpen && (
              <div className="absolute right-5 top-16 z-20 w-64 rounded-xl border border-neutral-300 bg-white p-4 shadow-xl">
                <p className="mb-2 text-[13px] font-medium text-black">Select Device 1</p>
                <select value={draftA} onChange={(e) => setDraftA(e.target.value)} className="mb-3 h-10 w-full rounded-xl border border-neutral-300 px-3 text-[13px] outline-none">
                  {UNITS.filter((u) => u.id !== draftB).map((u) => <option key={u.id} value={u.id}>{u.label} · {u.name}</option>)}
                </select>
                <p className="mb-2 text-[13px] font-medium text-black">Select Device 2</p>
                <select value={draftB} onChange={(e) => setDraftB(e.target.value)} className="mb-4 h-10 w-full rounded-xl border border-neutral-300 px-3 text-[13px] outline-none">
                  {UNITS.filter((u) => u.id !== draftA).map((u) => <option key={u.id} value={u.id}>{u.label} · {u.name}</option>)}
                </select>
                <div className="flex gap-2">
                  <Button variant="secondary" size="small" className="flex-1" onClick={() => setCompareOpen(false)}>Cancel</Button>
                  <Button variant="primary" size="small" className="flex-1" onClick={() => { setA(draftA); setB(draftB); setCompareOpen(false); }}>Apply</Button>
                </div>
              </div>
            )}
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={compared} margin={{ top: 8, right: 4, left: -18, bottom: 0 }} barGap={2}>
                  <CartesianGrid vertical={false} stroke="#ECEFF3" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#666D80", fontSize: 10 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#666D80", fontSize: 10 }} />
                  <Tooltip
                    formatter={(v: number | string) => `${formatMetric(metricId, Number(v))} ${metric.unit}`}
                    contentStyle={{ borderRadius: 12, border: "1px solid #E4E7EE" }}
                  />
                  {bench != null && <ReferenceLine y={bench} stroke="#C8D7FA" strokeDasharray="4 4" />}
                  <Bar dataKey={a} name={labelA} fill="#2B6BE2" radius={[4, 4, 0, 0]} maxBarSize={18} />
                  <Bar dataKey={b} name={labelB} fill="#C8D7FA" radius={[4, 4, 0, 0]} maxBarSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex gap-4 text-[12px] text-ui-muted">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-brand-600" /> {labelA}</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#C8D7FA]" /> {labelB}</span>
            </div>
          </section>
        </div>

        <section className="fig-card overflow-hidden">
          <div className="flex items-center justify-between p-5 pb-3">
            <div>
              <h2 className="text-[18px] font-medium text-black">Performance Report</h2>
              <p className="text-[12px] text-ui-muted">Units on the assessment, not a generated daily log</p>
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setFilterOpen((v) => !v)}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-[13px] font-medium",
                  filter === "All" ? "border-neutral-300 text-black hover:bg-neutral-50" : "border-brand-600 bg-ui-tint text-brand-600",
                )}
              >
                <FadersHorizontal size={16} /> {filter === "All" ? "Filter" : filter}
              </button>
              {filterOpen && (
                <div className="absolute right-0 top-12 z-10 w-40 overflow-hidden rounded-xl border border-neutral-300 bg-white py-1 shadow-xl">
                  {(["All", "Running", "Warning", "Unmeasured"] as const).map((f) => (
                    <button key={f} type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-neutral-50" onClick={() => { setFilter(f); setFilterOpen(false); }}>
                      {f}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left">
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
                    <td className="px-4 py-3 text-[13px] font-medium text-black">{row.label}<span className="ml-2 font-normal text-ui-muted">{row.name}</span></td>
                    <td className="px-4 py-3 text-[13px]">{row.demand ? fmtInt(row.demand) : "unmeasured"}</td>
                    <td className="px-4 py-3 text-[13px]">{row.demand ? `${row.share.toFixed(1)}%` : "—"}</td>
                    <td className="px-4 py-3 text-[13px]">{fmtInt(row.sec)}</td>
                    <td className="px-4 py-3 text-[13px]">{formatMetric("emissions", row.emissions)}</td>
                    <td className="px-4 py-3 text-[13px]">{row.saving ? formatMetric("saving", row.saving) : "—"}</td>
                    <td className="px-4 py-3"><Pill tone={statusTone(row.status)}>{row.status}</Pill></td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => navigate(`/reports?unit=${row.id}`)}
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
        </section>
      </div>
    </DashboardLayout>
  );
}
