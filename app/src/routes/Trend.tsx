import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, SlidersHorizontal, ArrowUpRight } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { cn } from '@/lib/utils';

// ─── Domain Data ───────────────────────────────────────────────────────────────

const UNITS = [
  { id: 'KILN-01', label: 'KILN-01' },
  { id: 'BOILER-02', label: 'BOILER-02' },
  { id: 'COMP-03', label: 'COMP-03' },
  { id: 'KILN-02', label: 'KILN-02' },
  { id: 'CHILL-01', label: 'CHILL-01' },
];

const METRICS = [
  { id: 'sec', label: 'SEC (kWh/t)', unit: 'kWh/t', benchmark: 1150 },
  { id: 'emissions', label: 'Emissions (tCO₂e)', unit: 'tCO₂e', benchmark: 320 },
  { id: 'leak', label: 'Leak Loss (kWh)', unit: 'kWh', benchmark: 5000 },
  { id: 'cost', label: 'At Risk (₹k)', unit: '₹k', benchmark: 80 },
];

// generate deterministic daily data for a unit+metric combo
function seedRand(seed: number) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

function generateDailyData(unitId: string, metricId: string, days: number, dateStart: Date) {
  const unitSeed = unitId.charCodeAt(0) + unitId.charCodeAt(unitId.length - 1);
  const metricSeed = metricId.charCodeAt(0) * 7;
  const rand = seedRand(unitSeed + metricSeed);
  const metric = METRICS.find(m => m.id === metricId)!;
  const base = metric.benchmark * (1 + (rand() * 0.4 - 0.1));

  return Array.from({ length: days }, (_, i) => {
    const date = new Date(dateStart);
    date.setDate(date.getDate() + i);
    const label = `${date.getDate()} ${date.toLocaleString('default', { month: 'short' })}`;
    const thisMonth = +(base + (rand() - 0.45) * base * 0.2).toFixed(1);
    const lastWeek = +(base + (rand() - 0.45) * base * 0.2).toFixed(1);
    return { label, date: date.toISOString().slice(0, 10), thisMonth, lastWeek };
  });
}

function generateCompareData(unit1: string, unit2: string, metricId: string, days: number, dateStart: Date) {
  const a = generateDailyData(unit1, metricId, days, dateStart);
  const b = generateDailyData(unit2, metricId, days, dateStart);
  return a.map((d, i) => ({ label: d.label, [unit1]: d.thisMonth, [unit2]: b[i].thisMonth }));
}

function generateTableData(unitId: string, days: number, dateStart: Date) {
  const rand = seedRand(unitId.charCodeAt(0) * 13);
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(dateStart);
    date.setDate(date.getDate() + i);
    const sec = +(1150 + rand() * 600 - 100).toFixed(0);
    const emissions = +(320 + rand() * 120 - 40).toFixed(1);
    const leak = +(3000 + rand() * 4000).toFixed(0);
    const cost = +(60 + rand() * 80).toFixed(0);
    const efficiency = +(75 + rand() * 20).toFixed(0);
    const status = sec > 1600 ? 'Leaking' : sec < 1250 ? 'OK' : 'Warning';
    return { date: date.toISOString().slice(0, 10), sec, emissions, leak, cost, efficiency, status };
  });
}

// ─── Date range helpers ────────────────────────────────────────────────────────
const RANGES: Record<string, number> = { '1W': 7, '1M': 30, '6M': 180, '1Y': 365 };

function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function fmtDate(d: Date) {
  return `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })} ${d.getFullYear()}`;
}

// ─── Custom Tooltip ────────────────────────────────────────────────────────────
const CustomLineTooltip = ({ active, payload, label, unit }: any) => {
  if (!active || !payload?.length) return null;
  const a = payload[0]?.value;
  const b = payload[1]?.value;
  const diff = a && b ? (((a - b) / b) * 100).toFixed(1) : null;
  return (
    <div className="bg-white border border-[#E4E7EE] rounded-xl p-3 shadow-lg text-[12px] min-w-[160px]">
      <p className="font-semibold text-[#132649] mb-2">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex justify-between gap-4 mb-1">
          <span className="text-[#666D80]">{p.name}</span>
          <span className="font-bold text-[#132649]">{p.value} {unit}</span>
        </div>
      ))}
      {diff !== null && (
        <div className={cn(
          "mt-2 pt-2 border-t border-[#E4E7EE] font-semibold flex items-center gap-1",
          parseFloat(diff) > 0 ? "text-red-500" : "text-[#146E3C]"
        )}>
          <span>{parseFloat(diff) > 0 ? '↑' : '↓'} {Math.abs(parseFloat(diff))}% {parseFloat(diff) > 0 ? 'Increasing' : 'Decreasing'}</span>
        </div>
      )}
    </div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
export default function TrendBenchmark() {
  const [selectedUnit, setSelectedUnit] = useState('KILN-01');
  const [selectedMetric, setSelectedMetric] = useState('sec');
  const [rangeKey, setRangeKey] = useState('1W');
  const [dateStart, setDateStart] = useState(new Date('2026-06-21'));

  // Comparison state
  const [compareUnit1, setCompareUnit1] = useState('KILN-01');
  const [compareUnit2, setCompareUnit2] = useState('BOILER-02');
  const [pendingUnit1, setPendingUnit1] = useState('KILN-01');
  const [pendingUnit2, setPendingUnit2] = useState('BOILER-02');
  const [showComparePicker, setShowComparePicker] = useState(false);

  // Dropdowns open state
  const [unitOpen, setUnitOpen] = useState(false);
  const [metricOpen, setMetricOpen] = useState(false);

  const days = RANGES[rangeKey];
  const dateEnd = addDays(dateStart, days - 1);
  const metric = METRICS.find(m => m.id === selectedMetric)!;

  // Navigate date range
  const navigate = (dir: 1 | -1) => {
    setDateStart(prev => addDays(prev, dir * days));
  };

  const historicalData = useMemo(
    () => generateDailyData(selectedUnit, selectedMetric, Math.min(days, 30), dateStart),
    [selectedUnit, selectedMetric, days, dateStart]
  );

  const compareData = useMemo(
    () => generateCompareData(compareUnit1, compareUnit2, selectedMetric, Math.min(days, 14), dateStart),
    [compareUnit1, compareUnit2, selectedMetric, days, dateStart]
  );

  const tableData = useMemo(
    () => generateTableData(selectedUnit, Math.min(days, 14), dateStart),
    [selectedUnit, days, dateStart]
  );

  const [filterOpen, setFilterOpen] = useState(false);
  const [showThisMonth, setShowThisMonth] = useState(true);
  const [showLastPeriod, setShowLastPeriod] = useState(true);
  const [showBenchmark, setShowBenchmark] = useState(true);
  const [showAnomaliesOnly, setShowAnomaliesOnly] = useState(false);

  const filteredHistoricalData = useMemo(() => {
    if (!showAnomaliesOnly) return historicalData;
    return historicalData.map(d => ({
      ...d,
      thisMonth: d.thisMonth > metric.benchmark * 1.1 ? d.thisMonth : null,
      lastWeek: d.lastWeek > metric.benchmark * 1.1 ? d.lastWeek : null,
    }));
  }, [historicalData, showAnomaliesOnly, metric.benchmark]);

  const avgValue = useMemo(() => {
    const vals = historicalData.map(d => d.thisMonth);
    return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
  }, [historicalData]);

  return (
    <DashboardLayout title="Trend & Benchmark">
      <div className="flex flex-col gap-6 pb-10">

        {/* ── Top controls ── */}
        <div className="flex items-center justify-between pt-2 flex-wrap gap-4">

          {/* Left: unit + metric selectors */}
          <div className="flex items-center gap-3">
            {/* Unit dropdown */}
            <div className="relative">
              <button
                onClick={() => { setUnitOpen(!unitOpen); setMetricOpen(false); }}
                className="flex items-center gap-2 bg-white border border-[#E4E7EE] rounded-xl px-4 py-2 text-[13px] font-semibold text-[#132649] shadow-sm hover:bg-gray-50 transition-colors min-w-[120px] justify-between"
              >
                {selectedUnit} <ChevronDown className="w-4 h-4 text-[#666D80]" />
              </button>
              {unitOpen && (
                <div className="absolute top-full left-0 mt-1 bg-white border border-[#E4E7EE] rounded-xl shadow-xl z-20 min-w-[140px] overflow-hidden">
                  {UNITS.map(u => (
                    <button key={u.id}
                      onClick={() => { setSelectedUnit(u.id); setUnitOpen(false); }}
                      className={cn(
                        "w-full text-left px-4 py-2.5 text-[13px] hover:bg-[#F4F7F9] transition-colors",
                        selectedUnit === u.id ? "text-[#2D71F7] font-semibold bg-blue-50" : "text-[#132649]"
                      )}
                    >{u.label}</button>
                  ))}
                </div>
              )}
            </div>

            {/* Metric dropdown */}
            <div className="relative">
              <button
                onClick={() => { setMetricOpen(!metricOpen); setUnitOpen(false); }}
                className="flex items-center gap-2 bg-white border border-[#E4E7EE] rounded-xl px-4 py-2 text-[13px] font-semibold text-[#132649] shadow-sm hover:bg-gray-50 transition-colors min-w-[160px] justify-between"
              >
                {metric.label} <ChevronDown className="w-4 h-4 text-[#666D80]" />
              </button>
              {metricOpen && (
                <div className="absolute top-full left-0 mt-1 bg-white border border-[#E4E7EE] rounded-xl shadow-xl z-20 min-w-[200px] overflow-hidden">
                  {METRICS.map(m => (
                    <button key={m.id}
                      onClick={() => { setSelectedMetric(m.id); setMetricOpen(false); }}
                      className={cn(
                        "w-full text-left px-4 py-2.5 text-[13px] hover:bg-[#F4F7F9] transition-colors",
                        selectedMetric === m.id ? "text-[#2D71F7] font-semibold bg-blue-50" : "text-[#132649]"
                      )}
                    >{m.label}</button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: date navigator + range buttons */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white border border-[#E4E7EE] rounded-xl px-4 py-2 shadow-sm">
              <button onClick={() => navigate(-1)} className="text-[#666D80] hover:text-[#132649] transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[13px] font-semibold text-[#132649] whitespace-nowrap px-2">
                {fmtDate(dateStart)} – {fmtDate(dateEnd)}
              </span>
              <button onClick={() => navigate(1)} className="text-[#666D80] hover:text-[#132649] transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center bg-white border border-[#E4E7EE] rounded-xl shadow-sm overflow-hidden">
              {Object.keys(RANGES).map(r => (
                <button key={r}
                  onClick={() => setRangeKey(r)}
                  className={cn(
                    "px-4 py-2 text-[13px] font-semibold transition-colors",
                    rangeKey === r
                      ? "bg-[#2D71F7] text-white"
                      : "text-[#666D80] hover:text-[#132649] hover:bg-gray-50"
                  )}
                >{r}</button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Charts row ── */}
        <div className="grid grid-cols-5 gap-6">

          {/* Left: Historical Line Chart (col-span-3) */}
          <div className="col-span-3 bg-white rounded-2xl p-6 border border-[#E4E7EE] shadow-sm relative">
            <div className="flex justify-between items-start mb-1">
              <div>
                <h2 className="text-[16px] font-semibold text-[#132649]">{metric.label} Historical</h2>
                <p className="text-[12px] text-[#666D80] mt-0.5">{fmtDate(dateStart)} · {fmtDate(dateEnd)}</p>
              </div>

              {/* Filter button + dropdown */}
              <div className="relative">
                <button
                  onClick={() => setFilterOpen(!filterOpen)}
                  className={cn(
                    "w-8 h-8 rounded-lg border flex items-center justify-center transition-colors",
                    filterOpen
                      ? "border-[#2D71F7] bg-blue-50 text-[#2D71F7]"
                      : "border-[#E4E7EE] text-[#666D80] hover:text-[#132649] hover:bg-gray-50"
                  )}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>

                {filterOpen && (
                  <div className="absolute top-10 right-0 bg-white border border-[#E4E7EE] rounded-2xl shadow-2xl z-20 p-4 w-[220px] animate-in fade-in slide-in-from-top-2 duration-200">
                    <p className="text-[12px] font-bold text-[#132649] uppercase tracking-wide mb-3">Chart Layers</p>

                    {[
                      { label: 'This Month', state: showThisMonth, toggle: () => setShowThisMonth(v => !v), color: '#2D71F7' },
                      { label: 'Last Period', state: showLastPeriod, toggle: () => setShowLastPeriod(v => !v), color: '#C8D7FA' },
                      { label: `Benchmark (${metric.benchmark} ${metric.unit})`, state: showBenchmark, toggle: () => setShowBenchmark(v => !v), color: '#666D80' },
                    ].map(item => (
                      <label key={item.label} className="flex items-center justify-between gap-3 py-2 cursor-pointer group">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                          <span className="text-[13px] text-[#132649]">{item.label}</span>
                        </div>
                        <div
                          onClick={item.toggle}
                          className={cn(
                            "w-9 h-5 rounded-full transition-colors relative cursor-pointer",
                            item.state ? "bg-[#2D71F7]" : "bg-gray-200"
                          )}
                        >
                          <div className={cn(
                            "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform",
                            item.state ? "left-4" : "left-0.5"
                          )} />
                        </div>
                      </label>
                    ))}

                    <div className="border-t border-[#E4E7EE] mt-2 pt-3">
                      <label className="flex items-center justify-between gap-3 cursor-pointer">
                        <span className="text-[13px] text-[#132649]">⚠ Anomalies only</span>
                        <div
                          onClick={() => setShowAnomaliesOnly(v => !v)}
                          className={cn(
                            "w-9 h-5 rounded-full transition-colors relative cursor-pointer",
                            showAnomaliesOnly ? "bg-red-500" : "bg-gray-200"
                          )}
                        >
                          <div className={cn(
                            "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform",
                            showAnomaliesOnly ? "left-4" : "left-0.5"
                          )} />
                        </div>
                      </label>
                      <p className="text-[11px] text-[#666D80] mt-1">Only show data points {'>'}10% above benchmark</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-baseline gap-2 my-4">
              <span className="text-[32px] font-bold text-[#132649] leading-none">{avgValue}</span>
              <span className="text-[14px] text-[#666D80] font-medium">Avg {metric.unit}</span>
            </div>

            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredHistoricalData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F2F5" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false}
                    tick={{ fill: '#666D80', fontSize: 10 }} dy={8}
                    interval={Math.floor(filteredHistoricalData.length / 6)}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#666D80', fontSize: 10 }} />
                  <Tooltip content={<CustomLineTooltip unit={metric.unit} />} />
                  {showBenchmark && (
                    <ReferenceLine y={metric.benchmark} stroke="#666D80" strokeDasharray="4 4"
                      label={{ position: 'right', value: `Benchmark`, fill: '#666D80', fontSize: 10 }}
                    />
                  )}
                  {showThisMonth && (
                    <Line type="monotone" dataKey="thisMonth" name="This Month"
                      stroke="#2D71F7" strokeWidth={2.5}
                      dot={false} activeDot={{ r: 5, fill: '#2D71F7', stroke: '#fff', strokeWidth: 2 }}
                      connectNulls={false}
                    />
                  )}
                  {showLastPeriod && (
                    <Line type="monotone" dataKey="lastWeek" name="Last Period"
                      stroke="#C8D7FA" strokeWidth={1.5}
                      dot={false} strokeDasharray="4 3"
                      activeDot={{ r: 4, fill: '#C8D7FA' }}
                      connectNulls={false}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center gap-5 mt-3">
              {showThisMonth && (
                <span className="flex items-center gap-1.5 text-[12px] text-[#666D80]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2D71F7]"></span> This Month
                </span>
              )}
              {showLastPeriod && (
                <span className="flex items-center gap-1.5 text-[12px] text-[#666D80]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C8D7FA]"></span> Last Period
                </span>
              )}
              {showAnomaliesOnly && (
                <span className="flex items-center gap-1.5 text-[12px] text-red-500 font-medium">
                  ⚠ Anomaly filter active
                </span>
              )}
            </div>
          </div>

          {/* Right: Comparison Chart (col-span-2) */}
          <div className="col-span-2 bg-white rounded-2xl p-6 border border-[#E4E7EE] shadow-sm relative">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-[16px] font-semibold text-[#132649]">{metric.label} Comparison</h2>
              <button
                onClick={() => { setPendingUnit1(compareUnit1); setPendingUnit2(compareUnit2); setShowComparePicker(!showComparePicker); }}
                className="flex items-center gap-2 bg-white border border-[#E4E7EE] rounded-xl px-3 py-1.5 text-[12px] font-semibold text-[#132649] hover:bg-gray-50 transition-colors shadow-sm"
              >
                {compareUnit1} vs {compareUnit2} <ChevronDown className="w-3.5 h-3.5 text-[#666D80]" />
              </button>
            </div>

            {/* Compare device picker modal */}
            {showComparePicker && (
              <div className="absolute top-[70px] right-6 bg-white border border-[#E4E7EE] rounded-2xl shadow-2xl z-30 p-5 w-[260px] animate-in fade-in slide-in-from-top-2 duration-200">
                <p className="text-[13px] font-semibold text-[#132649] mb-3">Select Device 1</p>
                <select
                  value={pendingUnit1}
                  onChange={e => setPendingUnit1(e.target.value)}
                  className="w-full border border-[#E4E7EE] rounded-xl px-3 py-2 text-[13px] text-[#132649] mb-4 outline-none focus:ring-2 focus:ring-[#2D71F7]/20 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Cpath fill=%27%23666D80%27 d=%27M4 6l4 4 4-4%27/%3E%3C/svg%3E')] bg-no-repeat bg-right-2 pr-8"
                >
                  {UNITS.filter(u => u.id !== pendingUnit2).map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                </select>

                <p className="text-[13px] font-semibold text-[#132649] mb-3">Select Device 2</p>
                <select
                  value={pendingUnit2}
                  onChange={e => setPendingUnit2(e.target.value)}
                  className="w-full border border-[#E4E7EE] rounded-xl px-3 py-2 text-[13px] text-[#132649] mb-5 outline-none focus:ring-2 focus:ring-[#2D71F7]/20 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Cpath fill=%27%23666D80%27 d=%27M4 6l4 4 4-4%27/%3E%3C/svg%3E')] bg-no-repeat bg-right-2 pr-8"
                >
                  {UNITS.filter(u => u.id !== pendingUnit1).map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                </select>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowComparePicker(false)}
                    className="flex-1 py-2 rounded-xl border border-[#E4E7EE] text-[13px] font-semibold text-[#132649] hover:bg-gray-50 transition-colors"
                  >Cancel</button>
                  <button
                    onClick={() => { setCompareUnit1(pendingUnit1); setCompareUnit2(pendingUnit2); setShowComparePicker(false); }}
                    className="flex-1 py-2 rounded-xl bg-[#2D71F7] text-white text-[13px] font-semibold hover:bg-blue-600 transition-colors shadow-sm"
                  >Apply</button>
                </div>
              </div>
            )}

            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={compareData} margin={{ top: 10, right: 5, left: -20, bottom: 0 }} barGap={2}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F2F5" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false}
                    tick={{ fill: '#666D80', fontSize: 10 }} dy={8}
                    interval={Math.floor(compareData.length / 5)}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#666D80', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E4E7EE', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}
                    labelStyle={{ color: '#132649', fontWeight: 600 }}
                  />
                  <ReferenceLine y={metric.benchmark} stroke="#E4E7EE" strokeDasharray="4 4" />
                  <Bar dataKey={compareUnit1} fill="#2D71F7" radius={[4, 4, 0, 0]} maxBarSize={18} />
                  <Bar dataKey={compareUnit2} fill="#C8D7FA" radius={[4, 4, 0, 0]} maxBarSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center gap-5 mt-3">
              <span className="flex items-center gap-1.5 text-[12px] text-[#666D80]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2D71F7]"></span> {compareUnit1}
              </span>
              <span className="flex items-center gap-1.5 text-[12px] text-[#666D80]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C8D7FA]"></span> {compareUnit2}
              </span>
            </div>
          </div>
        </div>

        {/* ── Performance Report Table ── */}
        <div className="bg-white rounded-2xl border border-[#E4E7EE] shadow-sm overflow-hidden">
          <div className="flex justify-between items-center p-6 pb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#132649]">Performance Report</h2>
              <p className="text-[12px] text-[#666D80] mt-0.5">{fmtDate(dateStart)} · {fmtDate(dateEnd)}</p>
            </div>
            <button className="flex items-center gap-2 border border-[#E4E7EE] rounded-xl px-4 py-2 text-[13px] font-medium text-[#132649] hover:bg-gray-50 transition-colors">
              <SlidersHorizontal className="w-4 h-4 text-[#666D80]" /> Filter
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[780px]">
              <thead>
                <tr className="border-y border-[#E4E7EE] bg-[#F9FAFB]">
                  {['Date', 'SEC (kWh/t)', 'Emissions (tCO₂e)', 'Leak Loss (kWh)', 'At Risk (₹k)', 'Efficiency (%)', 'Status', 'Action'].map(h => (
                    <th key={h} className="py-3 px-4 text-[11px] font-semibold text-[#666D80] uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableData.map((row, idx) => (
                  <tr key={idx} className="border-b border-[#E4E7EE]/60 last:border-0 hover:bg-[#F9FAFB]/60 transition-colors">
                    <td className="py-3.5 px-4 text-[13px] text-[#666D80]">{row.date}</td>
                    <td className="py-3.5 px-4 text-[13px] text-[#132649] font-medium">{row.sec}</td>
                    <td className="py-3.5 px-4 text-[13px] text-[#132649] font-medium">{row.emissions}</td>
                    <td className="py-3.5 px-4 text-[13px] text-[#132649] font-medium">{row.leak.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-[13px] text-[#132649] font-medium">₹{row.cost}k</td>
                    <td className="py-3.5 px-4 text-[13px] text-[#132649] font-medium">{row.efficiency}%</td>
                    <td className="py-3.5 px-4">
                      <span className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border",
                        row.status === 'OK' && "bg-[#E3F7F2] text-[#146E3C] border-[#146E3C]/10",
                        row.status === 'Leaking' && "bg-amber-50 text-amber-700 border-amber-200",
                        row.status === 'Warning' && "bg-blue-50 text-blue-600 border-blue-100"
                      )}>
                        <span className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          row.status === 'OK' && "bg-[#146E3C]",
                          row.status === 'Leaking' && "bg-amber-500",
                          row.status === 'Warning' && "bg-blue-500"
                        )}></span>
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button className="text-[#2D71F7] hover:text-blue-700 font-medium text-[13px] inline-flex items-center gap-0.5">
                        <ArrowUpRight className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
