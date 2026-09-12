import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

import { lossProfile, topMeasure } from '@/data/figures';
import { TierBadge } from '@/components/ui/pill';

/* Was "Leak Score 82 / 100". No such field exists: losses[].score is a 0..1
 * ranking weight, not a health index, and turning one into the other would be
 * the UI inventing a formula. The rings now carry the three ranked findings
 * sized by abatement, and the centre carries the total they add up to. */

export function LeakScore() {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-2xl p-6 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)] h-full flex flex-col">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-[#132649] font-semibold text-[16px]">Loss Profile</h3>
          <p className="text-[#666D80] text-[12px] mt-1">Ranked findings, by abatement</p>
        </div>
        <span className="text-[12px] font-medium text-[#132649]">PLANT-01</span>
      </div>

      {/* Donut Chart Simulation */}
      <div className="relative w-48 h-48 mx-auto my-6">
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
          {/* Outer circle (Green) */}
          <circle cx="50" cy="50" r="40" fill="none" stroke="#E3F7F2" strokeWidth="8" />
          <circle cx="50" cy="50" r="40" fill="none" stroke="#2D71F7" strokeWidth="8"
            strokeDasharray={`${251.2 * lossProfile.rings[0].share} 251.2`} strokeLinecap="round" />
          
          {/* Middle circle (Blue) */}
          <circle cx="50" cy="50" r="30" fill="none" stroke="#F6F8FA" strokeWidth="6" />
          <circle cx="50" cy="50" r="30" fill="none" stroke="#80A6EE" strokeWidth="6"
            strokeDasharray={`${188.4 * lossProfile.rings[1].share} 188.4`} strokeLinecap="round" />
        </svg>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[28px] font-bold text-[#132649] tracking-tight leading-none">{lossProfile.total}</span>
          <span className="text-[11px] text-[#666D80] font-medium mt-1">{lossProfile.totalUnit}</span>
        </div>
      </div>

      {/* One entry per ranked finding, in the engine's order */}
      <div className="flex justify-between items-start px-2 mb-8 gap-2">
        {lossProfile.rings.map((r, i) => (
          <div className="text-center min-w-0" key={r.id}>
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: ['#2D71F7', '#80A6EE', '#C4D8FF'][i] }}
              />
              <span className="text-[11px] text-[#666D80] font-medium">{r.label}</span>
            </div>
            <span className="text-[13px] font-bold text-[#132649] whitespace-nowrap">
              {r.display} t
            </span>
            <TierBadge tier={r.tier} className="ml-1 align-middle" />
          </div>
        ))}
      </div>

      {/* AI Suggestion Box */}
      <div className="bg-[#F4F7F9] rounded-xl p-5 border border-[#E4E7EE] mt-auto">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-[#2D71F7]" />
          <h4 className="text-[14px] font-semibold text-[#132649]">Circular Advisor</h4>
        </div>
        <p className="text-[13px] text-[#666D80] leading-relaxed mb-4">
          {topMeasure.label}. Abates <span className="font-semibold text-[#132649]">{topMeasure.abatement}</span> and saves <span className="font-semibold text-[#132649]">{topMeasure.saving}</span> a year on {topMeasure.capex} of capital — {topMeasure.payback} payback.
        </p>
        <Button 
          onClick={() => navigate('/advisor')}
          className="bg-[#2D71F7] hover:bg-blue-600 text-white shadow-sm h-9 px-5 text-sm font-medium rounded-lg flex items-center gap-2"
        >
          &larr; Fix this
        </Button>
      </div>
    </div>
  );
}
