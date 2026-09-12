import React from 'react';
import { Button } from '@/components/ui/button';

interface ProcessUnitGridProps {
  onViewDetail: (id: string) => void;
}

const mockUnits = [
  { id: 'KILN-01', name: 'Foundry Kiln A', type: 'Rotary Kiln', location: 'Plant A - Bay 1', kW: '2,500 kW', hours: '7,200', fuel: 'Natural Gas', status: 'OK' },
  { id: 'BOILER-02', name: 'Steam Boiler 2', type: 'Fire-tube', location: 'Plant A - Bay 2', kW: '1,200 kW', hours: '8,400', fuel: 'Coal', status: 'Leaking' },
  { id: 'COMP-03', name: 'Compressor Array', type: 'Oil-Injected Screw', location: 'Plant B - Utility', kW: '110 kW', hours: '4,500', fuel: 'Electricity', status: 'Unmeasured' },
  { id: 'KILN-02', name: 'Foundry Kiln B', type: 'Rotary Kiln', location: 'Plant A - Bay 1', kW: '2,500 kW', hours: '7,000', fuel: 'Natural Gas', status: 'OK' },
  { id: 'CHILL-01', name: 'Chiller Unit A', type: 'Centrifugal', location: 'Plant B - Roof', kW: '450 kW', hours: '8,760', fuel: 'Electricity', status: 'Leaking' },
  { id: 'PUMP-05', name: 'Cooling Water Pump', type: 'Centrifugal', location: 'Plant B - Utility', kW: '75 kW', hours: '8,760', fuel: 'Electricity', status: 'Unmeasured' },
];

export function ProcessUnitGrid({ onViewDetail }: ProcessUnitGridProps) {
  return (
    <div className="grid grid-cols-3 gap-6 mt-6">
      {mockUnits.map((unit, idx) => (
        <div key={idx} className="bg-white rounded-2xl border border-[#E4E7EE] shadow-[0_2px_10px_rgba(19,38,73,0.02)] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-[#2D71F7] text-white px-5 py-3 flex justify-between items-center">
            <span className="font-semibold tracking-tight">{unit.id}</span>
            {unit.status === 'OK' && (
              <span className="bg-white text-[#146E3C] px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#146E3C]"></span> OK
              </span>
            )}
            {unit.status === 'Leaking' && (
              <span className="bg-white text-amber-600 px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Leaking
              </span>
            )}
            {unit.status === 'Unmeasured' && (
              <span className="bg-white text-gray-500 px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full border-2 border-gray-400"></span> Unmeasured
              </span>
            )}
          </div>

          {/* Image Placeholder */}
          <div className="h-40 bg-gray-50 border-b border-[#E4E7EE] flex items-center justify-center">
            <img src={`https://api.dicebear.com/7.x/shapes/svg?seed=${unit.id}&backgroundColor=ffffff`} className="w-24 h-24 opacity-80 mix-blend-multiply" alt="Asset icon" />
          </div>

          {/* Details */}
          <div className="p-5 flex-1 flex flex-col">
            <div className="space-y-3 flex-1 mb-6">
              <div className="flex justify-between items-center text-[13px]">
                <span className="text-[#132649] font-semibold">Name</span>
                <span className="text-[#666D80]">{unit.name}</span>
              </div>
              <div className="flex justify-between items-center text-[13px]">
                <span className="text-[#132649] font-semibold">Type</span>
                <span className="text-[#666D80]">{unit.type}</span>
              </div>
              <div className="flex justify-between items-center text-[13px]">
                <span className="text-[#132649] font-semibold">Location</span>
                <span className="text-[#666D80]">{unit.location}</span>
              </div>
              <div className="flex justify-between items-center text-[13px]">
                <span className="text-[#132649] font-semibold">Capacity</span>
                <span className="text-[#666D80]">{unit.kW}</span>
              </div>
              <div className="flex justify-between items-center text-[13px]">
                <span className="text-[#132649] font-semibold">Ann. Hours</span>
                <span className="text-[#666D80]">{unit.hours}</span>
              </div>
            </div>
            
            <Button 
              onClick={() => onViewDetail(unit.id)}
              className="w-full bg-[#2D71F7] hover:bg-blue-600 text-white shadow-sm h-10 text-[13px] font-medium rounded-lg"
            >
              <span className="mr-2 text-lg leading-none transform -rotate-45">&rarr;</span> View Detail
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
