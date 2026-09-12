import React from 'react';
import { Factory, AlertTriangle, Coins, ShieldAlert } from 'lucide-react';

export function KPIGrid() {
  return (
    <div className="grid grid-cols-4 gap-6 mt-8">
      {/* Tile 1: Emissions */}
      <div className="bg-white rounded-2xl p-5 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#2D71F7]">
            <Factory className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-[#132649] font-semibold text-[15px]">Annual Emissions</h3>
            <p className="text-[#666D80] text-[12px] mt-0.5">Total Baseline tCO₂e</p>
          </div>
        </div>
        <div className="mt-5 flex items-baseline gap-2">
          <span className="text-[28px] font-bold text-[#132649] tracking-tight">7,894</span>
          <span className="text-[#666D80] text-[13px] font-medium">tCO₂e/yr</span>
        </div>
      </div>

      {/* Tile 2: CBAM Exposure */}
      <div className="bg-white rounded-2xl p-5 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#2D71F7]">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-[#132649] font-semibold text-[15px]">CBAM Exposure</h3>
            <p className="text-[#666D80] text-[12px] mt-0.5">Capital at Risk</p>
          </div>
        </div>
        <div className="mt-5 flex items-baseline gap-2">
          <span className="text-[28px] font-bold text-[#132649] tracking-tight">₹ 14.5M</span>
          <span className="text-[#666D80] text-[13px] font-medium">/ yr</span>
        </div>
      </div>

      {/* Tile 3: Free Abatement */}
      <div className="bg-white rounded-2xl p-5 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#2D71F7]">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-[#132649] font-semibold text-[15px]">Free Abatement</h3>
            <p className="text-[#666D80] text-[12px] mt-0.5">Negative MAC Savings</p>
          </div>
        </div>
        <div className="mt-5 flex items-baseline gap-2">
          <span className="text-[28px] font-bold text-[#132649] tracking-tight">₹ 2.8M</span>
          <span className="text-[#666D80] text-[13px] font-medium">/ yr</span>
        </div>
      </div>

      {/* Tile 4: Closure Gap */}
      <div className="bg-white rounded-2xl p-5 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)] flex flex-col justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#2D71F7]">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-[#132649] font-semibold text-[15px]">Closure Gap</h3>
            <p className="text-[#666D80] text-[12px] mt-0.5">Unexplained Demand</p>
          </div>
        </div>
        <div className="mt-5">
          <div className="inline-flex items-center justify-center w-full bg-[#E3F7F2]/50 text-[#146E3C] py-2 rounded-lg font-bold text-[15px] border border-[#146E3C]/10">
            17.6% (156,192 kWh)
          </div>
        </div>
      </div>
    </div>
  );
}
