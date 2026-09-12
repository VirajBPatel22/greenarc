import React, { useState } from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AnalysisModal({ isOpen, onClose }: AnalysisModalProps) {
  const [activeTab, setActiveTab] = useState('emissions');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#132649]/20 backdrop-blur-[2px]">
      <div 
        className="bg-white rounded-[20px] shadow-2xl w-full max-w-[500px] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200"
      >
        <div className="p-6 pb-4">
          <h2 className="text-[18px] font-semibold text-[#132649]">Deep Analysis</h2>
          <p className="text-[13px] text-[#666D80] mt-1">
            Track plant operations and efficiency gaps.
          </p>

          <div className="flex bg-[#F6F8FA] rounded-xl p-1 mt-6 border border-[#E4E7EE]/50">
            {[
              { id: 'emissions', label: 'Emissions' },
              { id: 'energy', label: 'Energy Usage' },
              { id: 'financial', label: 'Financial' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex-1 text-[13px] font-medium py-1.5 rounded-lg transition-all",
                  activeTab === tab.id
                    ? "bg-[#2D71F7] text-white shadow-sm"
                    : "text-[#666D80] hover:text-[#132649] hover:bg-white/50"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-6">
            <label className="text-[13px] font-medium text-[#132649] mb-2 block">Process Unit</label>
            <div className="relative">
              <select className="w-full appearance-none bg-white border border-[#E4E7EE] rounded-xl px-4 py-2.5 text-[14px] text-[#132649] font-medium focus:outline-none focus:ring-2 focus:ring-[#2D71F7]/20">
                <option>Foundry Kiln A</option>
                <option>Boiler 2</option>
                <option>Compressor Array</option>
              </select>
              <ChevronDown className="w-4 h-4 text-[#666D80] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="mt-6 border border-[#E4E7EE] rounded-xl overflow-hidden bg-gray-50/30">
            <div className="p-4 border-b border-[#E4E7EE]">
              <h4 className="text-[14px] font-semibold text-[#132649]">
                {activeTab === 'emissions' && 'Emissions Summary'}
                {activeTab === 'energy' && 'Energy Usage Summary'}
                {activeTab === 'financial' && 'Financial Exposure'}
              </h4>
              <p className="text-[12px] text-[#666D80] mt-0.5">Foundry Kiln A</p>
            </div>
            
            <div className="p-4 bg-white space-y-3">
              <div className="flex justify-between items-center text-[13px]">
                <span className="text-[#666D80] font-medium">MAX. Allowed</span>
                <span className="text-[#132649] font-semibold">12,000</span>
              </div>
              <div className="flex justify-between items-center text-[13px]">
                <span className="text-[#666D80] font-medium">Total Registered</span>
                <span className="text-[#132649] font-semibold">2,600</span>
              </div>
              <div className="flex justify-between items-center text-[13px]">
                <span className="text-[#666D80] font-medium">Avg. Daily Output</span>
                <span className="text-[#132649] font-semibold">6</span>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex justify-between items-end mb-3">
              <div>
                <h4 className="text-[14px] font-semibold text-[#132649]">Leak Score</h4>
                <p className="text-[12px] text-[#666D80] mt-0.5">Current Estimated Operational Condition</p>
              </div>
              <div className="flex items-center gap-1.5 bg-[#E3F7F2]/50 text-[#146E3C] px-2.5 py-1 rounded-md border border-[#146E3C]/10">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="text-[11px] font-semibold">Normal</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex-1 flex gap-1 h-3">
                {[...Array(30)].map((_, i) => (
                  <div 
                    key={i} 
                    className={cn(
                      "flex-1 rounded-sm",
                      i < 23 ? "bg-[#2D71F7]" : "bg-[#E4E7EE]"
                    )}
                  />
                ))}
              </div>
              <span className="text-[14px] font-bold text-[#132649]">78%</span>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-[#E4E7EE] bg-gray-50 flex gap-3 justify-end">
          <Button 
            onClick={onClose}
            variant="outline" 
            className="border-[#E4E7EE] text-[#132649] font-medium px-6 hover:bg-gray-100"
          >
            Cancel
          </Button>
          <Button 
            className="bg-[#2D71F7] hover:bg-blue-600 text-white font-medium px-8 shadow-sm flex items-center gap-2"
          >
            &larr; Optimize
          </Button>
        </div>
      </div>
    </div>
  );
}
