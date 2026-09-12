import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CompareModal } from './CompareModal';

export function SECGauge() {
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  return (
    <div className="bg-white rounded-2xl p-6 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)] h-full flex flex-col">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-[#132649] font-semibold text-[16px]">Specific Energy (SEC)</h3>
          <p className="text-[#666D80] text-[12px] mt-1">Updated from your July bill</p>
        </div>
        <div className="flex items-center gap-1.5 bg-[#E3F7F2]/50 text-[#146E3C] px-2.5 py-1 rounded-md border border-[#146E3C]/10">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span className="text-[12px] font-medium">Verified</span>
        </div>
      </div>

      {/* SVG Gauge Implementation matching Canva style */}
      <div className="relative w-full aspect-[2/1] mt-4 mb-8 flex justify-center">
        <svg viewBox="0 0 200 100" className="w-full h-full overflow-visible max-w-[240px]">
          {/* Background Arc */}
          <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#F6F8FA" strokeWidth="12" strokeLinecap="round" />
          
          {/* Foreground Arc (Value) */}
          <path d="M 20 100 A 80 80 0 0 1 140 30" fill="none" stroke="#2D71F7" strokeWidth="12" strokeLinecap="round" />
          
          {/* Ticks and Labels (0, 500, 1000, 1500, 2000) placed OUTSIDE the arc */}
          <text x="10" y="95" textAnchor="middle" fill="#132649" fontSize="10" fontWeight="600">0</text>
          <text x="35" y="35" textAnchor="middle" fill="#666D80" fontSize="8">500</text>
          <text x="100" y="12" textAnchor="middle" fill="#666D80" fontSize="8">1000</text>
          <text x="165" y="35" textAnchor="middle" fill="#666D80" fontSize="8">1500</text>
          <text x="190" y="95" textAnchor="middle" fill="#132649" fontSize="10" fontWeight="600">2000</text>

          {/* Needle */}
          <g transform="translate(100, 100) rotate(50)">
            <path d="M -4 0 L 0 -60 L 4 0 Z" fill="#2D71F7" />
            <circle cx="0" cy="0" r="6" fill="#132649" />
          </g>
        </svg>
      </div>

      <div className="flex items-end justify-between mt-auto pb-6 border-b border-[#E4E7EE]">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[32px] font-bold text-[#132649] tracking-tight">1,480</span>
          <span className="text-[#666D80] text-[13px] font-medium">kWh/t</span>
        </div>
        <Button 
          onClick={() => setIsCompareModalOpen(true)}
          className="bg-[#2D71F7] hover:bg-blue-600 text-white shadow-sm h-9 px-4 text-sm font-medium rounded-lg flex items-center gap-2"
        >
          Compare <span className="text-lg leading-none">&rarr;</span>
        </Button>
      </div>

      {/* Alert Information Section */}
      <div className="mt-6">
        <h4 className="text-[14px] font-semibold text-[#132649] mb-4">Alert Information</h4>
        
        <div className="bg-[#F6F8FA] rounded-xl p-4 border border-[#E4E7EE] mb-3">
          <div className="flex gap-3 items-start">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-[13px] font-semibold text-[#132649]">High SEC Detected</h5>
              <p className="text-[12px] text-[#666D80] mt-1 mb-2">
                Current SEC: <span className="font-medium text-[#132649]">1,480 kWh/t</span><br />
                Cluster Benchmark: <span className="font-medium text-[#132649]">1,150 kWh/t</span>
              </p>
              <p className="text-[12px] text-[#666D80] leading-relaxed">
                Your plant is operating 28.7% less efficiently than peer average. Proceed to Action Plan to view interventions.
              </p>
              <p className="text-[10px] text-[#666D80]/60 mt-3">Updated 2 min ago</p>
            </div>
          </div>
        </div>

      </div>

      <CompareModal isOpen={isCompareModalOpen} onClose={() => setIsCompareModalOpen(false)} />
    </div>
  );
}
