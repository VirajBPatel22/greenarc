import React from 'react';
import { useLocation } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function Placeholder() {
  const location = useLocation();
  
  // Format the path to look like a title (e.g. /asset-register -> Asset Register)
  const title = location.pathname
    .replace('/', '')
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <DashboardLayout>
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] border-2 border-dashed border-[#E4E7EE] rounded-2xl mt-8 bg-white/50">
        <h2 className="text-2xl font-semibold text-[#132649] mb-2">{title || 'Page'}</h2>
        <p className="text-[#666D80]">This section is ready for future implementation.</p>
      </div>
    </DashboardLayout>
  );
}
