import React from 'react';
import { Button } from '@/components/ui/button';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CompareModal({ isOpen, onClose }: CompareModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#132649]/20 backdrop-blur-[2px]">
      <div className="bg-white rounded-[20px] shadow-2xl w-full max-w-[450px] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
        <div className="p-6 pb-6">
          <h2 className="text-[18px] font-semibold text-[#132649]">SEC Benchmark Comparison</h2>
          <p className="text-[13px] text-[#666D80] mt-1">Compare your plant's efficiency against industry peers.</p>

          <div className="mt-8 flex gap-6 items-end">
            {/* Current Plant */}
            <div className="flex-1 flex flex-col items-center">
              <span className="text-[32px] font-bold text-[#132649] leading-none mb-2">1,480</span>
              <div className="w-full h-32 bg-[#2D71F7] rounded-t-xl" />
              <div className="mt-3 text-center">
                <p className="text-[13px] font-semibold text-[#132649]">Your Plant</p>
                <p className="text-[11px] text-[#666D80]">kWh/t</p>
              </div>
            </div>

            {/* Peer Benchmark */}
            <div className="flex-1 flex flex-col items-center">
              <span className="text-[24px] font-bold text-[#666D80] leading-none mb-2">1,150</span>
              <div className="w-full h-24 bg-[#E4E7EE] rounded-t-xl" />
              <div className="mt-3 text-center">
                <p className="text-[13px] font-semibold text-[#666D80]">Cluster Avg</p>
                <p className="text-[11px] text-[#666D80]">kWh/t</p>
              </div>
            </div>
          </div>
          
          <div className="mt-8 bg-amber-50 border border-amber-200/50 rounded-xl p-4">
             <p className="text-[13px] text-amber-800 leading-relaxed">
               Your Specific Energy Consumption is <strong>28.7% higher</strong> than the regional cluster benchmark. An optimization intervention is highly recommended.
             </p>
          </div>
        </div>

        <div className="p-4 border-t border-[#E4E7EE] bg-gray-50 flex justify-end gap-3">
          <Button onClick={onClose} variant="outline" className="border-[#E4E7EE] text-[#132649] font-medium px-6 hover:bg-gray-100">
            Close
          </Button>
          <Button className="bg-[#2D71F7] hover:bg-blue-600 text-white font-medium px-6 shadow-sm">
            View Interventions
          </Button>
        </div>
      </div>
    </div>
  );
}
