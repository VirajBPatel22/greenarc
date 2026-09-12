import React from 'react';
import { Filter, Maximize2 } from 'lucide-react';

const mockData = [
  { unit: 'Foundry Kiln A', base: '4,200', loss: '45,200', cost: '316,400', status: 'Leaking' },
  { unit: 'Boiler 2', base: '1,850', loss: '8,400', cost: '58,800', status: 'OK' },
  { unit: 'Cooling Tower', base: '920', loss: '-', cost: '-', status: 'Unmeasured' },
  { unit: 'Compressor Array', base: '640', loss: '12,500', cost: '87,500', status: 'Leaking' },
];

export function LeaksTable() {
  return (
    <div className="bg-white rounded-2xl p-6 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)] mt-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-[#132649] font-semibold text-[16px]">Top Leak Points</h3>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 border border-[#E4E7EE] rounded-lg px-4 py-1.5 text-[13px] font-medium text-[#132649] hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4 text-[#666D80]" />
            Filter
          </button>
          <button className="w-8 h-8 rounded-lg border border-[#E4E7EE] flex items-center justify-center text-[#666D80] hover:text-[#132649] hover:bg-gray-50 transition-colors">
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E4E7EE]">
              <th className="py-3 px-4 text-[12px] font-semibold text-[#132649]">Process Unit</th>
              <th className="py-3 px-4 text-[12px] font-semibold text-[#132649]">Base (tCO₂e)</th>
              <th className="py-3 px-4 text-[12px] font-semibold text-[#132649]">Leak Loss (kWh)</th>
              <th className="py-3 px-4 text-[12px] font-semibold text-[#132649]">At Risk (₹)</th>
              <th className="py-3 px-4 text-[12px] font-semibold text-[#132649]">Status</th>
            </tr>
          </thead>
          <tbody>
            {mockData.map((row, idx) => (
              <tr key={idx} className="border-b border-[#E4E7EE]/60 last:border-0 hover:bg-[#F4F7F9]/50 transition-colors">
                <td className="py-4 px-4 text-[13px] font-medium text-[#666D80]">{row.unit}</td>
                <td className="py-4 px-4 text-[13px] text-[#666D80]">{row.base}</td>
                <td className="py-4 px-4 text-[13px] text-[#666D80]">{row.loss}</td>
                <td className="py-4 px-4 text-[13px] text-[#666D80]">{row.cost}</td>
                <td className="py-4 px-4 text-[13px]">
                  {row.status === 'OK' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#E3F7F2]/50 text-[#146E3C] border border-[#146E3C]/10 font-medium">
                      <ShieldCheckIcon className="w-3 h-3" /> OK
                    </span>
                  )}
                  {row.status === 'Leaking' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-50 text-amber-600 border border-amber-200/50 font-medium">
                      <AlertIcon className="w-3 h-3" /> Leaking
                    </span>
                  )}
                  {row.status === 'Unmeasured' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-gray-100 text-gray-500 border border-gray-200/50 font-medium">
                      <UnknownIcon className="w-3 h-3" /> Unmeasured
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ShieldCheckIcon(props: any) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>;
}
function AlertIcon(props: any) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>;
}
function UnknownIcon(props: any) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>;
}
