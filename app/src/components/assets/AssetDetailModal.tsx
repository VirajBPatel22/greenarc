import React, { useState } from 'react';
import { ArrowLeft, Download, BellRing, BellOff, Sparkles, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SECGauge } from '../dashboard/SECGauge';
import { cn } from '@/lib/utils';

interface AssetDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  unitId: string | null;
}

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const mockChartData = [
  { day: 'Day 1', actual: 1420, benchmark: 1150 },
  { day: 'Day 5', actual: 1380, benchmark: 1150 },
  { day: 'Day 10', actual: 1450, benchmark: 1150 },
  { day: 'Day 15', actual: 1510, benchmark: 1150 },
  { day: 'Day 20', actual: 1490, benchmark: 1150 },
  { day: 'Day 25', actual: 1340, benchmark: 1150 },
  { day: 'Day 30', actual: 1360, benchmark: 1150 },
];

export function AssetDetailModal({ isOpen, onClose, unitId }: AssetDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'status' | 'graphics'>('status');
  const [alarmOn, setAlarmOn] = useState(true);

  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen || !unitId) return null;

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const element = document.getElementById('pdf-export-content');
      if (!element) return;
      
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`${unitId}_Asset_Report.pdf`);
    } catch (error) {
      console.error("Export failed:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="h-full flex flex-col animate-in slide-in-from-right-4 duration-300">
      <div id="pdf-export-content" className="flex flex-col h-full gap-4 bg-[#F4F7F9] p-4">
        
        {/* Top Header Row */}
        <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-2xl border border-[#E4E7EE] shadow-sm">
          <div className="flex items-center gap-4">
            <button 
              onClick={onClose}
              data-html2canvas-ignore="true"
              className="w-10 h-10 rounded-xl border border-[#E4E7EE] flex items-center justify-center text-[#132649] hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold text-[#132649]">{unitId}</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-[#F6F8FA] p-1 rounded-xl">
              <button 
                onClick={() => setActiveTab('status')}
                className={cn(
                  "px-6 py-1.5 rounded-lg text-[14px] font-medium transition-all",
                  activeTab === 'status' ? "bg-[#2D71F7] text-white shadow-sm" : "text-[#666D80] hover:text-[#132649]"
                )}
              >
                Status
              </button>
              <button 
                onClick={() => setActiveTab('graphics')}
                className={cn(
                  "px-6 py-1.5 rounded-lg text-[14px] font-medium transition-all",
                  activeTab === 'graphics' ? "bg-[#2D71F7] text-white shadow-sm" : "text-[#666D80] hover:text-[#132649]"
                )}
              >
                Graphics
              </button>
            </div>
            
            <div className="w-px h-8 bg-[#E4E7EE] mx-2"></div>
            
            <div className="flex items-center gap-3 mr-4">
              <button 
                onClick={() => setAlarmOn(!alarmOn)}
                className={cn(
                  "relative w-12 h-6 rounded-full transition-colors",
                  alarmOn ? "bg-[#2D71F7]" : "bg-gray-300"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
                  alarmOn ? "left-7" : "left-1"
                )}></div>
              </button>
              <span className="text-[14px] font-medium text-[#132649]">
                {alarmOn ? 'Alarm Active' : 'Turn Off Alarm'}
              </span>
            </div>

            <Button 
              onClick={handleExport} 
              disabled={isExporting}
              data-html2canvas-ignore="true"
              className="bg-[#2D71F7] hover:bg-blue-600 text-white gap-2 rounded-xl h-10 px-5 disabled:opacity-50"
            >
              <Download className="w-4 h-4" /> {isExporting ? 'Exporting...' : 'Export'}
            </Button>
          </div>
        </div>

        {activeTab === 'graphics' ? (
          /* Real Graphics Dashboard */
          <div className="flex flex-col gap-6 flex-1 h-full animate-in fade-in duration-300">
            {/* KPI Summary Row for Graphics */}
            <div className="grid grid-cols-3 gap-6">
              {[
                { label: 'Average SEC', val: '1,340', sub: 'kWh/t', trend: '-2.4%' },
                { label: 'Total Energy Consumed', val: '124,500', sub: 'kWh', trend: '+1.2%' },
                { label: 'Operational Uptime', val: '98.2', sub: '%', trend: '+0.5%' }
              ].map((kpi, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-5 border border-[#E4E7EE] flex flex-col justify-between h-[110px]">
                  <div className="flex justify-between items-center">
                    <span className="text-[#666D80] font-medium text-[13px]">{kpi.label}</span>
                    <span className={cn(
                      "text-[11px] font-bold px-2 py-0.5 rounded-full",
                      kpi.trend.startsWith('-') ? "bg-[#E3F7F2] text-[#146E3C]" : "bg-red-50 text-red-600"
                    )}>
                      {kpi.trend}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-auto">
                    <span className="text-[32px] font-bold text-[#132649] leading-none">{kpi.val}</span>
                    <span className="text-[13px] text-[#666D80] font-medium">{kpi.sub}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Line Chart Section */}
            <div className="flex-1 bg-white rounded-2xl border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)] p-6 flex flex-col">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-[16px] font-semibold text-[#132649]">30-Day Specific Energy Trend</h2>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 text-[12px] font-medium text-[#666D80]">
                    <span className="w-2 h-2 rounded-full bg-[#2D71F7]"></span>
                    Actual SEC
                  </span>
                  <span className="flex items-center gap-1.5 text-[12px] font-medium text-[#666D80] ml-3">
                    <span className="w-2 h-2 rounded-full border border-gray-400"></span>
                    Benchmark
                  </span>
                </div>
              </div>

              {/* Responsive Recharts Chart */}
              <div className="relative flex-1 w-full mt-4 min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockChartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E7EE" />
                    <XAxis 
                      dataKey="day" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#666D80', fontSize: 12 }} 
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#666D80', fontSize: 12 }}
                      domain={[500, 2000]}
                      ticks={[500, 1000, 1500, 2000]}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: '1px solid #E4E7EE', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                      labelStyle={{ color: '#132649', fontWeight: 600, marginBottom: '4px' }}
                    />
                    <ReferenceLine 
                      y={1150} 
                      stroke="#666D80" 
                      strokeDasharray="4 4" 
                      label={{ position: 'top', value: 'Benchmark (1150)', fill: '#666D80', fontSize: 11 }} 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="actual" 
                      name="Actual SEC"
                      stroke="#2D71F7" 
                      strokeWidth={3} 
                      dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                      activeDot={{ r: 6, fill: '#2D71F7' }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          /* Status Layout */
          <div className="flex flex-col gap-6 flex-1">
            {/* KPI Row */}
            <div className="grid grid-cols-4 gap-6">
              {[
                { label: 'Base emissions', val: '4,200', sub: 'tCO₂e' },
                { label: 'Leak Loss', val: '45,200', sub: 'kWh' },
                { label: 'At Risk', val: '₹ 316k', sub: 'Cost' }
              ].map((kpi, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-5 border border-[#E4E7EE] flex flex-col justify-between h-[120px]">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2D71F7] flex items-center justify-center">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <span className="text-[#132649] font-semibold text-[15px]">{kpi.label}</span>
                    </div>
                    <span className="text-[#666D80]">•••</span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-auto">
                    <span className="text-[32px] font-bold text-[#132649] leading-none">{kpi.val}</span>
                    <span className="text-[13px] text-[#666D80] font-medium">{kpi.sub}</span>
                  </div>
                </div>
              ))}
              
              <div className="bg-white rounded-2xl p-5 border border-[#E4E7EE] flex flex-col justify-between h-[120px]">
                 <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2D71F7] flex items-center justify-center">
                      <BellRing className="w-4 h-4" />
                    </div>
                    <span className="text-[#132649] font-semibold text-[15px]">Status</span>
                 </div>
                 <div className="mt-auto">
                   <div className="w-full bg-[#E3F7F2]/50 text-[#146E3C] py-2 rounded-lg font-bold text-[18px] border border-[#146E3C]/10 flex items-center justify-center tracking-wider">
                     LEAKING
                   </div>
                 </div>
              </div>
            </div>

            {/* Main Content Columns */}
            <div className="grid grid-cols-3 gap-6 flex-1 min-h-[600px]">
              {/* Left Col (Gauge matches dashboard) */}
              <div className="col-span-1 h-full">
                <SECGauge />
              </div>

              {/* Right Col */}
              <div className="col-span-2 flex flex-col gap-6">
                
                {/* Live Alert Table */}
                <div className="bg-white rounded-2xl p-6 border border-[#E4E7EE] flex-1">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-[#132649] font-semibold text-[16px]">Recent Events</h3>
                    <div className="flex items-center gap-2">
                      <span className="bg-red-50 text-red-600 border border-red-100 text-[11px] font-semibold px-2.5 py-1 rounded-md">1 Critical</span>
                      <span className="bg-amber-50 text-amber-600 border border-amber-100 text-[11px] font-semibold px-2.5 py-1 rounded-md">2 Warning</span>
                    </div>
                  </div>

                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[#E4E7EE]">
                        <th className="py-3 px-2 text-[12px] font-semibold text-[#132649]">Time</th>
                        <th className="py-3 px-2 text-[12px] font-semibold text-[#132649]">Event</th>
                        <th className="py-3 px-2 text-[12px] font-semibold text-[#132649]">Severity</th>
                        <th className="py-3 px-2 text-[12px] font-semibold text-[#132649]">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { time: '19:02:15', event: 'High SEC Detected', sev: 'Critical', desc: 'Efficiency dropped below 1,500 kWh/t' },
                        { time: '18:45:00', event: 'Valve Pressure Drop', sev: 'Warning', desc: 'Inlet valve pressure fluctuated 7.24 bar' },
                        { time: '14:20:11', event: 'Routine Maintenance', sev: 'Reminder', desc: 'Filter replacement due in 50 hours' },
                        { time: '09:00:00', event: 'Start-up', sev: 'Info', desc: 'Pre-heating cycle commenced normally' }
                      ].map((row, idx) => (
                        <tr key={idx} className="border-b border-[#E4E7EE]/60 last:border-0">
                          <td className="py-3 px-2 text-[13px] text-[#666D80]">{row.time}</td>
                          <td className="py-3 px-2 text-[13px] text-[#666D80]">{row.event}</td>
                          <td className="py-3 px-2 text-[13px] text-[#666D80]">{row.sev}</td>
                          <td className="py-3 px-2 text-[13px] text-[#666D80]">{row.desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* AI Insight */}
                <div className="bg-white rounded-2xl p-6 border border-[#E4E7EE]">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-[#132649] font-semibold text-[16px]">AI Insight</h3>
                  </div>
                  <div className="bg-[#F6F8FA] rounded-xl p-5 border border-[#E4E7EE]">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-5 h-5 text-[#2D71F7]" />
                        <h4 className="text-[14px] font-semibold text-[#132649]">Energy Optimization</h4>
                      </div>
                      <span className="bg-amber-50 text-amber-600 border border-amber-200/50 text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1.5">
                         <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Medium
                      </span>
                    </div>
                    <p className="text-[13px] text-[#666D80] leading-relaxed mt-1">
                      {unitId} has been operating with a degraded SEC for over 2 hours. Consider switching to standby mode or dispatching a technician to check the inlet valves to reduce energy waste.
                    </p>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
