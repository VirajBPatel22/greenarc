import { Factory, Wallet, Coins, ShieldAlert } from 'lucide-react';

import { kpi } from '@/data/figures';
import { TierBadge } from '@/components/ui/pill';

/* Values come from data/figures.ts, which derives them from engine output.
 * Two of these tiles used to carry numbers the engine does not produce —
 * see the header of that file for what they were and why they changed. */

export function KPIGrid() {
  return (
    /* 4-up, 2-up, 1-up — never 3, so the fourth tile cannot orphan.
       Thresholds are container-relative; see index.css. */
    <div className="dash-kpis mt-8">
      {/* Tile 1: Emissions */}
      <div className="bg-white rounded-2xl p-5 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#2D71F7]">
            <Factory className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-[#132649] font-semibold text-[14px]">Annual Emissions</h3>
            <p className="text-[#666D80] text-[12px] mt-0.5">{kpi.emissions.note}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-[28px] font-bold text-[#132649] tracking-tight whitespace-nowrap">{kpi.emissions.value}</span>
          <span className="text-[#666D80] text-[13px] font-medium">{kpi.emissions.unit}</span>
          <TierBadge tier={kpi.emissions.tier} className="ml-auto self-center" />
        </div>
      </div>

      {/* Tile 2: CBAM Exposure */}
      <div className="bg-white rounded-2xl p-5 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#2D71F7]">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-[#132649] font-semibold text-[14px]">Capital Required</h3>
            <p className="text-[#666D80] text-[12px] mt-0.5">{kpi.capital.note}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-[28px] font-bold text-[#132649] tracking-tight whitespace-nowrap">{kpi.capital.value}</span>
          <span className="text-[#666D80] text-[13px] font-medium">{kpi.capital.unit}</span>
          <TierBadge tier={kpi.capital.tier} className="ml-auto self-center" />
        </div>
      </div>

      {/* Tile 3: Free Abatement */}
      <div className="bg-white rounded-2xl p-5 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#2D71F7]">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-[#132649] font-semibold text-[14px]">Free Abatement</h3>
            <p className="text-[#666D80] text-[12px] mt-0.5">{kpi.freeAbatement.note}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-[28px] font-bold text-[#132649] tracking-tight whitespace-nowrap">{kpi.freeAbatement.value}</span>
          <span className="text-[#666D80] text-[13px] font-medium">{kpi.freeAbatement.unit}</span>
          <TierBadge tier={kpi.freeAbatement.tier} className="ml-auto self-center" />
        </div>
      </div>

      {/* Tile 4: Closure Gap */}
      <div className="bg-white rounded-2xl p-5 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)] flex flex-col justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#2D71F7]">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-[#132649] font-semibold text-[14px]">Closure Gap</h3>
            <p className="text-[#666D80] text-[12px] mt-0.5">Unexplained Demand</p>
          </div>
        </div>
        <div className="mt-5">
          <div className="inline-flex items-center justify-center w-full bg-[#E3F7F2]/50 text-[#146E3C] py-2 rounded-lg font-bold text-[14px] border border-[#146E3C]/10">
            {kpi.closureGap.value} {kpi.closureGap.unit}
          </div>
        </div>
      </div>
    </div>
  );
}
