import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AnalysisModal } from './AnalysisModal';

export function Charts() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Calendar Heatmap (Cycle Count equivalent) */}
      <div className="bg-white rounded-2xl p-6 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)] flex-1">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-[#132649] font-semibold text-[16px]">Closure Gap History</h3>
          <div className="flex items-center gap-2">
            <select className="text-[13px] text-[#132649] border border-[#E4E7EE] rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-[#2D71F7]/20">
              <option>Weekly View</option>
              <option>Monthly View</option>
            </select>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="w-8 h-8 rounded-lg border border-[#E4E7EE] flex items-center justify-center text-[#666D80] hover:text-[#132649] hover:bg-gray-50 transition-colors"
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Heatmap Grid Simulation */}
        <div className="flex mt-4 h-[200px] cursor-pointer" onClick={() => setIsModalOpen(true)}>
          <div className="flex flex-col justify-between text-[11px] text-[#666D80] font-medium pr-4 py-2">
            <span>20%</span>
            <span>15%</span>
            <span>10%</span>
            <span>5%</span>
            <span>0%</span>
          </div>
          <div className="flex-1 flex flex-col justify-between">
            {/* 5 rows of 7 days */}
            {[...Array(5)].map((_, rowIdx) => (
              <div key={rowIdx} className="flex justify-between gap-1.5 h-[30px]">
                {[...Array(7)].map((_, colIdx) => {
                  // Simulate random intensities matching the Canva blue theme
                  const intensities = [
                    'bg-[#E4E7EE]', 
                    'bg-blue-200', 
                    'bg-blue-400', 
                    'bg-[#2D71F7]', 
                    'bg-blue-700'
                  ];
                  const randomColor = intensities[Math.floor(Math.random() * intensities.length)];
                  
                  return (
                    <div 
                      key={colIdx} 
                      className={`flex-1 rounded ${randomColor} hover:ring-2 ring-offset-1 ring-[#2D71F7]/50 transition-all`}
                    ></div>
                  );
                })}
              </div>
            ))}
            <div className="flex justify-between text-[11px] text-[#666D80] font-medium mt-2">
              <span className="flex-1 text-center">M</span>
              <span className="flex-1 text-center">T</span>
              <span className="flex-1 text-center">W</span>
              <span className="flex-1 text-center">T</span>
              <span className="flex-1 text-center">F</span>
              <span className="flex-1 text-center">S</span>
              <span className="flex-1 text-center">S</span>
            </div>
          </div>
        </div>
      </div>

      {/* Energy Consumption Bar Chart */}
      <div className="bg-white rounded-2xl p-6 border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)] flex-1">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-[#132649] font-semibold text-[16px]">Attributable vs Billed Demand</h3>
          <button 
            onClick={() => navigate('/trend')}
            className="w-8 h-8 rounded-lg border border-[#E4E7EE] flex items-center justify-center text-[#666D80] hover:text-[#132649] hover:bg-gray-50 transition-colors"
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* Bar chart simulation */}
        <div 
          className="flex gap-1 h-[60px] items-end mb-4 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => navigate('/trend')}
        >
          {[...Array(30)].map((_, i) => (
            <div 
              key={i} 
              className={`flex-1 rounded-t-sm ${i < 20 ? 'bg-[#2D71F7]' : 'bg-[#E4E7EE]'}`}
              style={{ height: `${Math.max(20, Math.random() * 100)}%` }}
            ></div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#E4E7EE]/60">
          <p className="text-[13px] text-[#132649] font-medium">Billed: 888,000 kWh</p>
          <p className="text-[13px] text-[#666D80] mt-1">Attributable: 731,808 kWh</p>
        </div>
      </div>

      <AnalysisModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
