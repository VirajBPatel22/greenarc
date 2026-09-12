import React, { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  ChevronLeft, ChevronRight, ChevronDown, SlidersHorizontal, ArrowUpRight, ArrowLeft, Download, Check, Settings, HelpCircle, Database
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

// ─── Domain Data & Generators ─────────────────────────────────────────────
const UNITS = [
  { id: 'COMP-01', label: 'COMP-01' },
  { id: 'KILN-01', label: 'KILN-01' },
  { id: 'BOILER-02', label: 'BOILER-02' },
];

const METRICS = [
  { id: 'sec', label: 'SEC', unit: 'kWh/t', color: '#2D71F7' },
  { id: 'emissions', label: 'Emissions', unit: 'tCO₂e', color: '#F5A623' },
  { id: 'leak', label: 'Leak Loss', unit: 'kWh', color: '#146E3C' },
  { id: 'cost', label: 'At Risk', unit: '₹k', color: '#D0021B' },
];

function seedRand(seed: number) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

// Generate daily report data
function generateDailyData(unitId: string, days: number, dateStart: Date) {
  const rand = seedRand(unitId.charCodeAt(0) * 17 + dateStart.getTime());
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(dateStart);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().slice(0, 10);
    const label = `${date.getDate()} ${date.toLocaleString('default', { month: 'short' })}`;
    
    // Values scaled for the chart (0-100 range roughly)
    const sec = +(60 + rand() * 30).toFixed(1);
    const emissions = +(40 + rand() * 40).toFixed(1);
    const leak = +(10 + rand() * 20).toFixed(1);
    const cost = +(20 + rand() * 15).toFixed(1);
    
    // Actual table values
    const tableSec = +(1150 + rand() * 600 - 100).toFixed(0);
    const tableEmissions = +(320 + rand() * 120 - 40).toFixed(1);
    const tableLeak = +(3000 + rand() * 4000).toFixed(0);
    const tableCost = +(60 + rand() * 80).toFixed(0);
    const efficiency = +(75 + rand() * 20).toFixed(0);
    const status = tableSec > 1600 ? 'Leaking' : tableSec < 1250 ? 'OK' : 'Warning';

    return { 
      date: dateStr, label, 
      sec, emissions, leak, cost,
      tableSec, tableEmissions, tableLeak, tableCost, efficiency, status
    };
  });
}

// Generate hourly report data for a specific day
function generateHourlyData(unitId: string, dateStr: string) {
  const rand = seedRand(unitId.charCodeAt(0) + new Date(dateStr).getTime());
  return Array.from({ length: 12 }, (_, i) => {
    const hour = 8 + i; // 8 AM to 7 PM
    const timeStr = `${hour.toString().padStart(2, '0')}:00`;
    
    // Values scaled for the chart
    const sec = +(60 + Math.sin(i) * 15 + rand() * 10).toFixed(1);
    const emissions = +(40 + Math.cos(i) * 20 + rand() * 10).toFixed(1);
    const leak = +(10 + rand() * 5).toFixed(1);
    const cost = +(20 + rand() * 8).toFixed(1);

    // Actual table values
    const tableSec = +(1150 + rand() * 600 - 100).toFixed(0);
    const tableEmissions = +(320 + rand() * 120 - 40).toFixed(1);
    const tableLeak = +(3000 + rand() * 4000).toFixed(0);
    const tableCost = +(60 + rand() * 80).toFixed(0);
    const efficiency = +(75 + rand() * 20).toFixed(0);
    const status = tableSec > 1600 ? 'Leaking' : tableSec < 1250 ? 'OK' : 'Warning';

    return { 
      time: timeStr, label: timeStr,
      sec, emissions, leak, cost,
      tableSec, tableEmissions, tableLeak, tableCost, efficiency, status
    };
  });
}

// Date format helper
function fmtDate(d: Date) {
  return `${d.getDate().toString().padStart(2, '0')} ${d.toLocaleString('default', { month: 'short' })} ${d.getFullYear().toString().slice(2)}`;
}

function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

// ─── Custom Tooltip ────────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[#E4E7EE] rounded-xl p-3 shadow-[0_8px_30px_rgb(0,0,0,0.12)] text-[12px] min-w-[180px]">
      <p className="font-semibold text-[#132649] mb-3">{label}</p>
      {payload.map((p: any, i: number) => {
        const metric = METRICS.find(m => m.id === p.dataKey);
        return (
          <div key={i} className="flex justify-between items-center gap-4 mb-2 last:mb-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }}></span>
              <span className="text-[#666D80]">{metric?.label}</span>
            </div>
            <span className="font-bold text-[#132649]">{p.value} {metric?.unit}</span>
          </div>
        );
      })}
    </div>
  );
};

// ─── Simple SVG Gauge Component ───────────────────────────────────────────────
function MetricGauge({ title, subtitle, value, max, unit, color, icon: Icon }: any) {
  const radius = 40;
  const cx = 50;
  const cy = 50;
  const circumference = 2 * Math.PI * radius;
  // Make it a semi-circle (half circumference)
  const arcLength = circumference / 2;
  const strokeDasharray = `${arcLength} ${circumference}`;
  const strokeDashoffset = arcLength - (value / max) * arcLength;

  return (
    <div className="bg-white border border-[#E4E7EE] rounded-2xl p-5 shadow-sm flex flex-col relative h-[140px]">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#F4F7F9] flex items-center justify-center text-[#2D71F7]">
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[14px] font-semibold text-[#132649]">{title}</h3>
            <p className="text-[11px] text-[#666D80]">{subtitle}</p>
          </div>
        </div>
        <button className="text-[#666D80] hover:text-[#132649]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
        </button>
      </div>

      <div className="absolute bottom-4 left-0 w-full flex items-end justify-between px-6">
        <div className="w-24 h-12 relative overflow-hidden -ml-2">
          <svg viewBox="0 0 100 50" className="w-full h-full overflow-visible">
            {/* Background arc */}
            <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#F0F2F5" strokeWidth="12" strokeLinecap="round" />
            {/* Value arc */}
            <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke={color} strokeWidth="12" strokeLinecap="round"
              strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset}
              style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
            />
          </svg>
          <div className="absolute bottom-0 left-0 w-full flex justify-between text-[10px] text-[#666D80] font-medium px-1">
            <span>0</span>
            <span>{max}</span>
          </div>
        </div>
        
        <div className="flex items-baseline gap-1 relative z-10">
          <span className="text-[24px] font-bold text-[#132649] leading-none">{value}</span>
          <span className="text-[12px] text-[#666D80] font-medium">{unit}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function Reports() {
  const [selectedUnit, setSelectedUnit] = useState('COMP-01');
  const [dateStart, setDateStart] = useState(new Date('2026-07-01'));
  const [granularity, setGranularity] = useState<'Daily' | 'Weekly' | 'Monthly'>('Monthly');
  
  const days = granularity === 'Monthly' ? 31 : granularity === 'Weekly' ? 7 : 1;
  const dateEnd = addDays(dateStart, days - 1);
  
  const [activeMetrics, setActiveMetrics] = useState<Record<string, boolean>>({
    sec: true, emissions: false, leak: true, cost: true
  });

  // State for drill-down
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Filters
  const [chartStatusFilter, setChartStatusFilter] = useState('All');
  const [isChartDropdownOpen, setIsChartDropdownOpen] = useState(false);
  
  const [tableStatusFilter, setTableStatusFilter] = useState('All');
  const [isTableDropdownOpen, setIsTableDropdownOpen] = useState(false);

  const toggleMetric = (id: string) => {
    setActiveMetrics(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Generate data
  const dailyData = useMemo(
    () => generateDailyData(selectedUnit, days, dateStart),
    [selectedUnit, days, dateStart]
  );

  const hourlyData = useMemo(
    () => selectedDate ? generateHourlyData(selectedUnit, selectedDate) : [],
    [selectedUnit, selectedDate]
  );

  // Apply filters
  const filteredData = useMemo(() => {
    let data: any[] = selectedDate ? hourlyData : dailyData;
    if (tableStatusFilter !== 'All') {
      data = data.filter(d => d.status === tableStatusFilter);
    }
    return data;
  }, [selectedDate, hourlyData, dailyData, tableStatusFilter]);

  const chartData = useMemo(() => {
    let data: any[] = selectedDate ? hourlyData : dailyData;
    if (chartStatusFilter !== 'All') {
      data = data.filter(d => d.status === chartStatusFilter);
    }
    return data;
  }, [selectedDate, hourlyData, dailyData, chartStatusFilter]);

  // Averages for the gauges in drill-down
  const averages = useMemo(() => {
    if (!hourlyData.length) return { sec: 0, emissions: 0, leak: 0, cost: 0 };
    const sums = hourlyData.reduce((acc, row) => ({
      sec: acc.sec + row.sec,
      emissions: acc.emissions + row.emissions,
      leak: acc.leak + row.leak,
      cost: acc.cost + row.cost,
    }), { sec: 0, emissions: 0, leak: 0, cost: 0 });
    const len = hourlyData.length;
    return {
      sec: (sums.sec / len).toFixed(1),
      emissions: (sums.emissions / len).toFixed(1),
      leak: (sums.leak / len).toFixed(1),
      cost: (sums.cost / len).toFixed(1),
    };
  }, [hourlyData]);

  // Navigate date range (only applies to general view)
  const navigate = (dir: 1 | -1) => {
    setDateStart(prev => addDays(prev, dir * days));
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 pb-10">
        
        {/* ── Header ── */}
        <div className="flex items-center justify-between pt-2">
          {selectedDate ? (
            // Drill-down Header
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSelectedDate(null)}
                className="w-10 h-10 rounded-xl border border-[#E4E7EE] bg-white flex items-center justify-center text-[#132649] hover:bg-gray-50 transition-colors shadow-sm"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-[20px] font-semibold text-[#132649] tracking-tight">{selectedUnit} - {selectedDate}</h1>
            </div>
          ) : (
            // General Header Controls
            <div className="flex items-center gap-4">
              {/* Unit Dropdown */}
              <div className="relative">
                <select 
                  value={selectedUnit}
                  onChange={e => setSelectedUnit(e.target.value)}
                  className="appearance-none bg-white border border-[#E4E7EE] rounded-xl pl-4 pr-10 py-2.5 text-[14px] font-semibold text-[#132649] shadow-sm hover:bg-gray-50 transition-colors outline-none cursor-pointer min-w-[140px]"
                >
                  {UNITS.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666D80] pointer-events-none" />
              </div>
            </div>
          )}

          {/* Right Header Controls */}
          <div className="flex items-center gap-4">
            {/* Granularity Toggle */}
            <div className="flex items-center bg-white border border-[#E4E7EE] rounded-xl p-1 shadow-sm">
              {(['Daily', 'Weekly', 'Monthly'] as const).map(g => (
                <button 
                  key={g} 
                  onClick={() => setGranularity(g)}
                  className={cn(
                    "px-4 py-1.5 text-[13px] font-medium rounded-lg transition-colors",
                    g === granularity ? "bg-gray-100 text-[#132649]" : "text-[#666D80] hover:text-[#132649]"
                  )}
                >
                  {g}
                </button>
              ))}
            </div>

            {/* Date Navigator */}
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

            <Button className="bg-[#2D71F7] hover:bg-blue-600 text-white rounded-xl h-10 px-5 text-[13px] font-semibold shadow-sm gap-2">
              <Download className="w-4 h-4" /> Export
            </Button>
          </div>
        </div>

        {/* ── Drill-down Modal (Visible when a date is selected) ── */}
        {selectedDate && (
          <div className="fixed inset-0 z-50 flex flex-col bg-[#F4F7F9] overflow-y-auto animate-in slide-in-from-bottom-4 duration-300 pb-10">
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-[#E4E7EE] px-8 py-4 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setSelectedDate(null)}
                  className="w-10 h-10 rounded-xl border border-[#E4E7EE] bg-white flex items-center justify-center text-[#132649] hover:bg-gray-50 transition-colors shadow-sm"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-[20px] font-semibold text-[#132649] tracking-tight">{selectedUnit}</h1>
              </div>
              <Button className="bg-[#2D71F7] hover:bg-blue-600 text-white rounded-xl h-10 px-5 text-[13px] font-semibold shadow-sm gap-2">
                <Download className="w-4 h-4" /> Export
              </Button>
            </div>

            <div className="px-8 pt-8 flex flex-col gap-6 max-w-[1400px] mx-auto w-full">
              {/* Gauges */}
              <div className="grid grid-cols-4 gap-6">
                <MetricGauge title="Avg. SEC" subtitle="Total Runtime" value={averages.sec} max={100} unit="kWh/t" color="#2D71F7" icon={LineChart} />
                <MetricGauge title="Avg. Emissions" subtitle="Power Performance" value={averages.emissions} max={100} unit="tCO₂e" color="#F5A623" icon={Settings} />
                <MetricGauge title="Avg. Leak Loss" subtitle="Current Loss" value={averages.leak} max={100} unit="kWh" color="#146E3C" icon={HelpCircle} />
                <MetricGauge title="Avg. At Risk" subtitle="Current Flow Rate" value={averages.cost} max={100} unit="₹k" color="#D0021B" icon={Database} />
              </div>

              {/* Graphic Section */}
              <div className="flex gap-6 h-[400px]">
                {/* Left: Graphic Selector */}
                <div className="w-[200px] shrink-0 bg-white border border-[#E4E7EE] rounded-2xl p-5 shadow-sm flex flex-col">
                  <h3 className="text-[14px] font-semibold text-[#132649] mb-5">Select Graphic</h3>
                  <div className="flex flex-col gap-4">
                    {METRICS.map(m => {
                      const isActive = activeMetrics[m.id];
                      return (
                        <label key={m.id} className="flex items-center gap-3 cursor-pointer group">
                          <div className={cn(
                            "w-[18px] h-[18px] rounded flex items-center justify-center transition-colors border",
                            isActive ? "bg-[#2D71F7] border-[#2D71F7]" : "border-[#E4E7EE] bg-gray-50 group-hover:border-[#2D71F7]/50"
                          )}>
                            {isActive && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                          </div>
                          <span className="text-[13px] font-medium text-[#132649]">{m.label}</span>
                          <input 
                            type="checkbox" 
                            className="sr-only" 
                            checked={isActive} 
                            onChange={() => toggleMetric(m.id)}
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Line Chart */}
                <div className="flex-1 bg-white border border-[#E4E7EE] rounded-2xl p-6 shadow-sm flex flex-col relative">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h2 className="text-[16px] font-semibold text-[#132649]">Performance Graphic</h2>
                      <p className="text-[12px] text-[#666D80] mt-0.5">
                        {selectedDate}
                      </p>
                    </div>
                  </div>

                  <div className="flex-1 min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F2F5" />
                        <XAxis 
                          dataKey="label" 
                          axisLine={false} 
                          tickLine={false}
                          tick={{ fill: '#666D80', fontSize: 11 }} 
                          dy={12}
                          interval={1}
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#666D80', fontSize: 11 }}
                          domain={[0, 100]} 
                          ticks={[10, 20, 40, 60, 80, 100]}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#2D71F7', strokeWidth: 1, strokeDasharray: '4 4' }} />
                        
                        {METRICS.map(m => activeMetrics[m.id] && (
                          <Line 
                            key={m.id}
                            type="stepAfter" 
                            dataKey={m.id} 
                            stroke={m.color} 
                            strokeWidth={1.5}
                            dot={false}
                            activeDot={{ r: 4, fill: m.color, stroke: '#fff', strokeWidth: 2 }}
                            isAnimationActive={false}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Custom Chart Legend matching Figma */}
                  <div className="flex items-center gap-6 mt-4 pl-4">
                    {METRICS.map(m => (
                      <div key={m.id} className={cn("flex items-center gap-2 transition-opacity", !activeMetrics[m.id] && "opacity-40")}>
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.color }}></span>
                        <span className="text-[12px] font-medium text-[#132649]">{m.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Hourly Table */}
              <div className="bg-white rounded-2xl border border-[#E4E7EE] shadow-sm overflow-hidden">
                <div className="flex justify-between items-center p-6 pb-4">
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#132649]">Performance Report</h2>
                    <p className="text-[12px] text-[#666D80] mt-0.5">
                      {selectedDate}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[900px]">
                    <thead>
                      <tr className="border-y border-[#E4E7EE] bg-[#F9FAFB]">
                        {['Time', 'SEC (kWh/t)', 'Emissions (tCO₂e)', 'Leak Loss (kWh)', 'At Risk (₹k)', 'Efficiency (%)', 'Status'].map(h => (
                          <th key={h} className="py-3.5 px-6 text-[11px] font-semibold text-[#666D80] uppercase tracking-wide whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {hourlyData.map((row: any, idx: number) => (
                        <tr key={idx} className="border-b border-[#E4E7EE]/60 last:border-0 hover:bg-[#F9FAFB]/60 transition-colors">
                          <td className="py-3.5 px-6 text-[13px] text-[#666D80] font-medium">{row.time}</td>
                          <td className="py-3.5 px-6 text-[13px] text-[#132649] font-medium">{row.tableSec}</td>
                          <td className="py-3.5 px-6 text-[13px] text-[#132649] font-medium">{row.tableEmissions}</td>
                          <td className="py-3.5 px-6 text-[13px] text-[#132649] font-medium">{row.tableLeak.toLocaleString()}</td>
                          <td className="py-3.5 px-6 text-[13px] text-[#132649] font-medium">₹{row.tableCost}k</td>
                          <td className="py-3.5 px-6 text-[13px] text-[#132649] font-medium">{row.efficiency}%</td>
                          <td className="py-3.5 px-6">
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
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Middle Section: Graphic (Main View) ── */}
        <div className="flex gap-6 h-[400px]">
          {/* Left: Graphic Selector */}
          <div className="w-[200px] shrink-0 bg-white border border-[#E4E7EE] rounded-2xl p-5 shadow-sm flex flex-col">
            <h3 className="text-[14px] font-semibold text-[#132649] mb-5">Select Graphic</h3>
            <div className="flex flex-col gap-4">
              {METRICS.map(m => {
                const isActive = activeMetrics[m.id];
                return (
                  <label key={m.id} className="flex items-center gap-3 cursor-pointer group">
                    <div className={cn(
                      "w-[18px] h-[18px] rounded flex items-center justify-center transition-colors border",
                      isActive ? "bg-[#2D71F7] border-[#2D71F7]" : "border-[#E4E7EE] bg-gray-50 group-hover:border-[#2D71F7]/50"
                    )}>
                      {isActive && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                    </div>
                    <span className="text-[13px] font-medium text-[#132649]">{m.label}</span>
                    <input 
                      type="checkbox" 
                      className="sr-only" 
                      checked={isActive} 
                      onChange={() => toggleMetric(m.id)}
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* Right: Line Chart */}
          <div className="flex-1 bg-white border border-[#E4E7EE] rounded-2xl p-6 shadow-sm flex flex-col relative">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-[16px] font-semibold text-[#132649]">Performance Graphic</h2>
                <p className="text-[12px] text-[#666D80] mt-0.5">
                  {selectedDate ? selectedDate : `${fmtDate(dateStart)} - ${fmtDate(dateEnd)}`}
                </p>
              </div>
              
              <div className="flex gap-3">
                <div className="relative">
                  <button 
                    onClick={() => setIsChartDropdownOpen(!isChartDropdownOpen)}
                    className="flex items-center gap-2 border border-[#E4E7EE] rounded-lg px-3 py-1.5 text-[12px] font-medium text-[#132649] hover:bg-gray-50"
                  >
                    {chartStatusFilter} <ChevronDown className="w-3.5 h-3.5 text-[#666D80]" />
                  </button>
                  {isChartDropdownOpen && (
                    <div className="absolute right-0 top-full mt-1 w-32 bg-white border border-[#E4E7EE] rounded-xl shadow-lg z-10 py-1 overflow-hidden">
                      {['All', 'OK', 'Warning', 'Leaking'].map(f => (
                        <button
                          key={f}
                          onClick={() => { setChartStatusFilter(f); setIsChartDropdownOpen(false); }}
                          className={cn(
                            "w-full text-left px-4 py-2 text-[12px] hover:bg-gray-50 transition-colors",
                            chartStatusFilter === f ? "font-semibold text-[#132649] bg-gray-50" : "text-[#666D80]"
                          )}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button className="w-8 h-8 flex items-center justify-center border border-[#E4E7EE] rounded-lg text-[#666D80] hover:text-[#132649] hover:bg-gray-50">
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F2F5" />
                  <XAxis 
                    dataKey="label" 
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fill: '#666D80', fontSize: 11 }} 
                    dy={12}
                    interval={selectedDate ? 1 : Math.floor(chartData.length / 8)}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#666D80', fontSize: 11 }}
                    domain={[0, 100]} 
                    ticks={[10, 20, 40, 60, 80, 100]}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#2D71F7', strokeWidth: 1, strokeDasharray: '4 4' }} />
                  
                  {METRICS.map(m => activeMetrics[m.id] && (
                    <Line 
                      key={m.id}
                      type="stepAfter" 
                      dataKey={m.id} 
                      stroke={m.color} 
                      strokeWidth={1.5}
                      dot={false}
                      activeDot={{ r: 4, fill: m.color, stroke: '#fff', strokeWidth: 2 }}
                      isAnimationActive={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Custom Chart Legend matching Figma */}
            <div className="flex items-center gap-6 mt-4 pl-4">
              {METRICS.map(m => (
                <div key={m.id} className={cn("flex items-center gap-2 transition-opacity", !activeMetrics[m.id] && "opacity-40")}>
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.color }}></span>
                  <span className="text-[12px] font-medium text-[#132649]">{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Bottom Section: Report Table ── */}
        <div className="bg-white rounded-2xl border border-[#E4E7EE] shadow-sm overflow-hidden">
          <div className="flex justify-between items-center p-6 pb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#132649]">Performance Report</h2>
              <p className="text-[12px] text-[#666D80] mt-0.5">
                {selectedDate ? selectedDate : `${fmtDate(dateStart)} - ${fmtDate(dateEnd)}`}
              </p>
            </div>
            <div className="relative">
              <button 
                onClick={() => setIsTableDropdownOpen(!isTableDropdownOpen)}
                className={cn(
                  "flex items-center gap-2 border rounded-xl px-4 py-2 text-[13px] font-medium transition-colors",
                  tableStatusFilter !== 'All' 
                    ? "border-[#2D71F7] bg-[#EAF1FE] text-[#2D71F7]" 
                    : "border-[#E4E7EE] text-[#132649] hover:bg-gray-50"
                )}
              >
                <SlidersHorizontal className="w-4 h-4" /> 
                {tableStatusFilter === 'All' ? 'Filter' : tableStatusFilter}
              </button>
              {isTableDropdownOpen && (
                <div className="absolute right-0 top-full mt-1 w-32 bg-white border border-[#E4E7EE] rounded-xl shadow-lg z-10 py-1 overflow-hidden">
                  {['All', 'OK', 'Warning', 'Leaking'].map(f => (
                    <button
                      key={f}
                      onClick={() => { setTableStatusFilter(f); setIsTableDropdownOpen(false); }}
                      className={cn(
                        "w-full text-left px-4 py-2 text-[12px] hover:bg-gray-50 transition-colors",
                        tableStatusFilter === f ? "font-semibold text-[#132649] bg-gray-50" : "text-[#666D80]"
                      )}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[900px]">
              <thead>
                <tr className="border-y border-[#E4E7EE] bg-[#F9FAFB]">
                  {[(selectedDate ? 'Time' : 'Date'), 'SEC (kWh/t)', 'Emissions (tCO₂e)', 'Leak Loss (kWh)', 'At Risk (₹k)', 'Efficiency (%)', 'Status', 'Action'].map(h => (
                    <th key={h} className="py-3.5 px-6 text-[11px] font-semibold text-[#666D80] uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredData.map((row: any, idx: number) => (
                  <tr key={idx} className="border-b border-[#E4E7EE]/60 last:border-0 hover:bg-[#F9FAFB]/60 transition-colors">
                    <td className="py-3.5 px-6 text-[13px] text-[#666D80] font-medium">
                      {selectedDate ? row.time : row.date}
                    </td>
                    <td className="py-3.5 px-6 text-[13px] text-[#132649] font-medium">{row.tableSec}</td>
                    <td className="py-3.5 px-6 text-[13px] text-[#132649] font-medium">{row.tableEmissions}</td>
                    <td className="py-3.5 px-6 text-[13px] text-[#132649] font-medium">{row.tableLeak.toLocaleString()}</td>
                    <td className="py-3.5 px-6 text-[13px] text-[#132649] font-medium">₹{row.tableCost}k</td>
                    <td className="py-3.5 px-6 text-[13px] text-[#132649] font-medium">{row.efficiency}%</td>
                    <td className="py-3.5 px-6">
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
                    <td className="py-3.5 px-6">
                      {!selectedDate && (
                        <button 
                          onClick={() => setSelectedDate(row.date)}
                          className="text-[#2D71F7] hover:text-blue-700 font-medium text-[13px] inline-flex items-center gap-1 bg-[#EAF1FE] px-3 py-1 rounded-lg transition-colors hover:bg-blue-100"
                        >
                          View <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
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
