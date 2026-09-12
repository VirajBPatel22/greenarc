import { useState } from 'react';
import { Search } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProcessUnitGrid } from '@/components/assets/ProcessUnitGrid';
import { EventLogsTable } from '@/components/assets/EventLogsTable';
import { AssetDetailModal } from '@/components/assets/AssetDetailModal';
import { cn } from '@/lib/utils';

export default function AssetRegister() {
  const [activeTab, setActiveTab] = useState<'units' | 'logs'>('units');
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null);

  return (
    <DashboardLayout title="Asset Register">
      {selectedUnit ? (
        <AssetDetailModal 
          isOpen={true} 
          unitId={selectedUnit} 
          onClose={() => setSelectedUnit(null)} 
        />
      ) : (
        <div className="flex flex-col h-full animate-in fade-in duration-200">
          {/* Header Section */}
          <div className="flex justify-between items-center mb-6 pt-4">
            <div className="flex gap-2 bg-[#F6F8FA] p-1 rounded-xl border border-[#E4E7EE]/50">
              <button
                onClick={() => setActiveTab('units')}
                className={cn(
                  "px-5 py-1.5 rounded-lg text-[13px] font-medium transition-all",
                  activeTab === 'units'
                    ? "bg-[#2D71F7] text-white shadow-sm"
                    : "text-[#666D80] hover:text-[#132649] hover:bg-white/50"
                )}
              >
                Process Units
              </button>
              <button
                onClick={() => setActiveTab('logs')}
                className={cn(
                  "px-5 py-1.5 rounded-lg text-[13px] font-medium transition-all",
                  activeTab === 'logs'
                    ? "bg-[#2D71F7] text-white shadow-sm"
                    : "text-[#666D80] hover:text-[#132649] hover:bg-white/50"
                )}
              >
                Logs
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="w-4 h-4 text-[#666D80] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={activeTab === 'units' ? "Search Units..." : "Search Logs..."}
                  className="w-64 h-9 pl-9 pr-4 bg-white border border-[#E4E7EE] rounded-lg text-[13px] text-[#132649] placeholder:text-[#666D80]/60 outline-none focus:ring-2 focus:ring-[#2D71F7]/20 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto pb-8">
            {activeTab === 'units' ? (
              <ProcessUnitGrid onViewDetail={(id) => setSelectedUnit(id)} />
            ) : (
              <EventLogsTable onViewDetail={(id) => setSelectedUnit(id)} />
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
