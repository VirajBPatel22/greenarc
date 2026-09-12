import React from 'react';
import { Filter, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EventLogsTableProps {
  onViewDetail: (id: string) => void;
}

const mockEvents = [
  { time: '19:02:15', unitId: 'FOUNDRY-01', category: 'Operational', event: 'Start-up', desc: 'Machine started, initial heating cycle' },
  { time: '19:02:15', unitId: 'COMP-03', category: 'Maintenance', event: 'Replace Filter', desc: 'Air filter replaced after 2000 hours' },
  { time: '19:02:15', unitId: 'BOILER-02', category: 'Fault', event: 'Overheating', desc: 'Temperature > 95°C, auto shutdown triggered' },
  { time: '19:02:15', unitId: 'KILN-02', category: 'Operational', event: 'Start-up', desc: 'Pre-heating cycle commenced' },
  { time: '19:02:15', unitId: 'CHILL-01', category: 'System Adjustment', event: 'Change Setpoint', desc: 'Cooling load decreased manually' },
  { time: '19:02:15', unitId: 'FOUNDRY-01', category: 'Operational', event: 'Load → Unload', desc: 'Batch processing completed' },
  { time: '19:02:15', unitId: 'PUMP-05', category: 'System Adjustment', event: 'Inspect Seal', desc: 'Pump seal inspected, no issues found' },
  { time: '19:02:15', unitId: 'BOILER-02', category: 'Operational', event: 'Idle Mode', desc: 'Machine running on standby' },
  { time: '19:02:15', unitId: 'COMP-03', category: 'Maintenance', event: 'Power Trip', desc: 'Electrical failure detected in sub-panel' },
  { time: '19:02:15', unitId: 'COMP-03', category: 'Operational', event: 'Restart', desc: 'Restart after power trip' },
];

export function EventLogsTable({ onViewDetail }: EventLogsTableProps) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)] mt-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-[#132649] font-semibold text-[16px]">Process Unit Event Logs</h3>
        <div className="flex items-center gap-3">
          <select className="text-[13px] text-[#132649] border border-[#E4E7EE] rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-[#2D71F7]/20 font-medium">
            <option>All Units</option>
            <option>FOUNDRY-01</option>
            <option>BOILER-02</option>
          </select>
          <button className="flex items-center gap-2 border border-[#E4E7EE] rounded-lg px-4 py-1.5 text-[13px] font-medium text-[#132649] hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4 text-[#666D80]" />
            Filter
          </button>
          <button className="w-8 h-8 rounded-lg border border-[#E4E7EE] flex items-center justify-center text-[#666D80] hover:text-[#132649] hover:bg-gray-50 transition-colors">
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="border-b border-[#E4E7EE]">
              <th className="py-3 px-4 text-[12px] font-semibold text-[#132649]">Time</th>
              <th className="py-3 px-4 text-[12px] font-semibold text-[#132649]">Category</th>
              <th className="py-3 px-4 text-[12px] font-semibold text-[#132649]">Event</th>
              <th className="py-3 px-4 text-[12px] font-semibold text-[#132649]">Description</th>
              <th className="py-3 px-4 text-[12px] font-semibold text-[#132649] text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {mockEvents.map((row, idx) => (
              <tr key={idx} className="border-b border-[#E4E7EE]/60 last:border-0 hover:bg-[#F4F7F9]/50 transition-colors">
                <td className="py-3.5 px-4 text-[13px] text-[#666D80]">{row.time}</td>
                <td className="py-3.5 px-4 text-[13px]">
                  {/* Category Pill matching Canva styles */}
                  <span className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium whitespace-nowrap",
                    row.category === 'Operational' && "bg-blue-50 text-blue-600 border-blue-100",
                    row.category === 'Maintenance' && "bg-green-50 text-green-700 border-green-200",
                    row.category === 'Fault' && "bg-red-50 text-red-600 border-red-100",
                    row.category === 'System Adjustment' && "bg-amber-50 text-amber-700 border-amber-200"
                  )}>
                    <span className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      row.category === 'Operational' && "bg-blue-500",
                      row.category === 'Maintenance' && "bg-green-500",
                      row.category === 'Fault' && "bg-red-500",
                      row.category === 'System Adjustment' && "bg-amber-500"
                    )}></span>
                    {row.category}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-[13px] text-[#666D80]">{row.event}</td>
                <td className="py-3.5 px-4 text-[13px] text-[#666D80] truncate max-w-[200px]">{row.desc}</td>
                <td className="py-3.5 px-4 text-right">
                  <button 
                    onClick={() => onViewDetail(row.unitId)}
                    className="text-[#2D71F7] hover:text-blue-700 font-medium text-[13px] inline-flex items-center gap-1"
                  >
                    <span className="text-lg leading-none transform -rotate-45">&rarr;</span> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
