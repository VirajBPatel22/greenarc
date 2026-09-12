import { useState } from "react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { KPIGrid } from "@/components/dashboard/KPIGrid";
import { SECGauge } from "@/components/dashboard/SECGauge";
import { Charts } from "@/components/dashboard/Charts";
import { LeakScore } from "@/components/dashboard/LeakScore";
import { LeaksTable } from "@/components/dashboard/LeaksTable";
import { AnalysisModal } from "@/components/dashboard/AnalysisModal";
import { OptimizeModal } from "@/components/dashboard/OptimizeModal";
import type { AnalyzeTab } from "@/data/figures";

export default function Dashboard() {
  const [pane, setPane] = useState<"analyze" | "optimize" | null>(null);
  const [tab, setTab] = useState<AnalyzeTab>("cycle");

  const openAnalyze = (next: AnalyzeTab = "cycle") => {
    setTab(next);
    setPane("analyze");
  };

  return (
    <DashboardLayout>
      <div className="fig-card mt-2 p-5">
        <KPIGrid onAnalyze={openAnalyze} />
        <div className="dash-panels mt-5">
          <SECGauge />
          <Charts onAnalyze={openAnalyze} />
          <LeakScore onAnalyze={openAnalyze} />
        </div>
        <LeaksTable onAnalyze={openAnalyze} />
      </div>

      <AnalysisModal
        isOpen={pane === "analyze"}
        tab={tab}
        onTab={setTab}
        onClose={() => setPane(null)}
        onOptimize={() => setPane("optimize")}
      />
      <OptimizeModal
        isOpen={pane === "optimize"}
        onClose={() => setPane(null)}
      />
    </DashboardLayout>
  );
}
