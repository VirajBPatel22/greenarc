import React from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export function LeakScore() {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-2xl p-6 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)] h-full flex flex-col">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-[#132649] font-semibold text-[16px]">Leak Score</h3>
          <p className="text-[#666D80] text-[12px] mt-1">Updated from your July bill</p>
        </div>
        <span className="text-[12px] font-medium text-[#132649]">PLANT-01</span>
      </div>

      {/* Donut Chart Simulation */}
      <div className="relative w-48 h-48 mx-auto my-6">
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
          {/* Outer circle (Green) */}
          <circle cx="50" cy="50" r="40" fill="none" stroke="#E3F7F2" strokeWidth="8" />
          <circle cx="50" cy="50" r="40" fill="none" stroke="#146E3C" strokeWidth="8" strokeDasharray="251.2" strokeDashoffset="45" strokeLinecap="round" />
          
          {/* Middle circle (Blue) */}
          <circle cx="50" cy="50" r="30" fill="none" stroke="#F6F8FA" strokeWidth="6" />
          <circle cx="50" cy="50" r="30" fill="none" stroke="#2D71F7" strokeWidth="6" strokeDasharray="188.4" strokeDashoffset="80" strokeLinecap="round" />
        </svg>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[32px] font-bold text-[#132649] tracking-tight leading-none">82</span>
          <span className="text-[11px] text-[#666D80] font-medium mt-1">/ 100</span>
        </div>
      </div>

      {/* 3 Metrics under donut */}
      <div className="flex justify-between items-center px-2 mb-8">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
            <span className="text-[11px] text-[#666D80] font-medium">Billed</span>
          </div>
          <span className="text-[13px] font-bold text-[#132649]">888k kWh</span>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <div className="w-2 h-2 rounded-full bg-[#146E3C]"></div>
            <span className="text-[11px] text-[#666D80] font-medium">Demand</span>
          </div>
          <span className="text-[13px] font-bold text-[#132649]">731k kWh</span>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <div className="w-2 h-2 rounded-full bg-[#2D71F7]"></div>
            <span className="text-[11px] text-[#666D80] font-medium">MAC</span>
          </div>
          <span className="text-[13px] font-bold text-[#132649]">Negative</span>
        </div>
      </div>

      {/* AI Suggestion Box */}
      <div className="bg-[#F4F7F9] rounded-xl p-5 border border-[#E4E7EE] mt-auto">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-[#2D71F7]" />
          <h4 className="text-[14px] font-semibold text-[#132649]">Circular Advisor</h4>
        </div>
        <p className="text-[13px] text-[#666D80] leading-relaxed mb-4">
          Replace standard inlet valves with smart pressure controllers. Estimated savings: <span className="font-semibold text-[#132649]">₹ 420,000/yr</span>. Payback period: 8 months.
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
