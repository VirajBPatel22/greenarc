import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { KPIGrid } from '@/components/dashboard/KPIGrid';
import { SECGauge } from '@/components/dashboard/SECGauge';
import { Charts } from '@/components/dashboard/Charts';
import { LeakScore } from '@/components/dashboard/LeakScore';
import { LeaksTable } from '@/components/dashboard/LeaksTable';

export default function Dashboard() {
  return (
    <DashboardLayout>
      <KPIGrid />
      
      {/* 3-column middle section mimicking Canva */}
      <div className="grid grid-cols-3 gap-6 mt-6 min-h-[460px]">
        {/* Left Column */}
        <div className="col-span-1 h-full">
          <SECGauge />
        </div>
        
        {/* Middle Column */}
        <div className="col-span-1 h-full">
          <Charts />
        </div>
        
        {/* Right Column */}
        <div className="col-span-1 h-full">
          <LeakScore />
        </div>
      </div>

      {/* Bottom Table */}
      <LeaksTable />
    </DashboardLayout>
  );
}
