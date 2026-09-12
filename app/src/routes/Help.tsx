import { ArrowSquareOut, FileText, Question, Sparkle } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAssessment } from "@/api/assessment";
import { fmtInt, fmtPct } from "@/data/assessment";
import { useFigures } from "@/data/figures";

export default function Help() {
  const a = useAssessment();
  const { secFigures } = useFigures();
  return (
    <DashboardLayout title="Help" subtitle="How to read the assessment without treating it as live telemetry">
      <div className="fig-card mx-auto max-w-3xl p-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="fig-tile"><Question size={20} /></span>
          <div>
            <h2 className="text-[18px] font-medium text-black">Reading GreenArc</h2>
            <p className="text-[13px] text-ui-muted">{a.facility.name} · {a.facility.district}</p>
          </div>
        </div>
        <dl className="space-y-5 text-[14px] leading-[1.6]">
          <div>
            <dt className="font-medium text-black">Headline units</dt>
            <dd className="text-ui-muted">Only tCO₂e, rupees, or a percentage against benchmark appear as headlines. Everything else is an instrument reading.</dd>
          </div>
          <div>
            <dt className="font-medium text-black">Published figures</dt>
            <dd className="text-ui-muted">
              Attributable {fmtInt(a.closure.attributableKwh)} kWh of {fmtInt(a.closure.billedKwh)} billed.
              SEC {secFigures.display} vs {secFigures.benchmarkDisplay} kWh/t ({secFigures.gamma}).
              Closure gap {fmtPct(a.closure.rho)}.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-black">Provenance</dt>
            <dd className="text-ui-muted">Every quantity carries a tier. A result inherits the weakest tier it depends on. T4 means not connected — we do not invent a kWh for it.</dd>
          </div>
          <div>
            <dt className="font-medium text-black">Advisor</dt>
            <dd className="text-ui-muted">The Circular Advisor composes sentences around retrieved and computed content. It will not originate a figure or a citation.</dd>
          </div>
        </dl>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <Link to="/advisor" className="flex items-center gap-2 rounded-xl border border-neutral-300 px-3 py-3 text-[13px] font-medium hover:bg-neutral-50">
            <Sparkle size={16} className="text-brand-600" /> Circular Advisor
          </Link>
          <Link to="/reports" className="flex items-center gap-2 rounded-xl border border-neutral-300 px-3 py-3 text-[13px] font-medium hover:bg-neutral-50">
            <FileText size={16} className="text-brand-600" /> Compliance Report
          </Link>
          <Link to="/trend" className="flex items-center gap-2 rounded-xl border border-neutral-300 px-3 py-3 text-[13px] font-medium hover:bg-neutral-50">
            <ArrowSquareOut size={16} className="text-brand-600" /> Trend & Benchmark
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
