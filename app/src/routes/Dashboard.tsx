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
      
      {/* Thresholds live in index.css, on the container rather than the
          viewport — the rail is three widths, so the same window gives three
          different content widths. */}
      <div className="dash-panels mt-6">
        <SECGauge />
        <Charts />
        <LeakScore />
      </div>

      {/* Bottom Table */}
      <LeaksTable />
    </DashboardLayout>
  );
}
