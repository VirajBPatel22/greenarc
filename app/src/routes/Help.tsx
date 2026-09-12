import { ArrowSquareOut, FileText, Question, Sparkle, HardDrives, Leaf, MapTrifold, Calculator, FilePdf, Lifebuoy } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAssessment } from "@/api/assessment";
import { fmtInt, fmtPct } from "@/data/assessment";
import { useFigures } from "@/data/figures";

export default function Help() {
  const a = useAssessment();
  const { secFigures } = useFigures();

  const cards = [
    {
      title: "Asset Mapping & Configuration",
      icon: HardDrives,
      color: "text-blue-600",
      bg: "bg-blue-50",
      content: "GreenArc dynamically infers missing specifications using industry benchmarks. To model your facility, declare your primary energy inlets and physical process nodes in the Flow Builder, or list them manually in the Asset Register. The engine instantly recalculates your baseline upon any structural change.",
    },
    {
      title: "Traceability & Provenance",
      icon: MapTrifold,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      content: "Every computed metric in the platform is strictly traceable. We never invent missing data. When an instrument reading is missing, the engine falls back to a calculated estimate (T2) or a sector default (T3) and explicitly flags the reduced confidence across all downstream formulas.",
    },
    {
      title: "Specific Energy Consumption (SEC)",
      icon: Calculator,
      color: "text-amber-600",
      bg: "bg-amber-50",
      content: <>Your SEC measures the total equivalent energy consumed per metric ton of output. Your current SEC is <strong className="text-black font-medium">{secFigures.display} kWh/t</strong>. GreenArc continuously benchmarks this ratio against your regional industry cluster ({secFigures.benchmarkDisplay} kWh/t) to isolate operational drift.</>,
    },
    {
      title: "Abatement Economics (MACC)",
      icon: Sparkle,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      content: "The Marginal Abatement Cost Curve mathematically ranks all viable operational interventions. It calculates the upfront capital expenditure against the projected energy savings and carbon abatement. Prioritize interventions on the left side of the curve for the fastest financial payback.",
    },
    {
      title: "Government Subsidy Mechanics",
      icon: Leaf,
      color: "text-brand-600",
      bg: "bg-brand-50",
      content: "The assessment engine actively monitors your abatement potential against active state and central policies. Interventions that guarantee a structural reduction in energy consumption of ≥10% automatically trigger eligibility for programs like the ADEETIE interest subvention scheme.",
    },
    {
      title: "Investment-Grade Auditing",
      icon: FilePdf,
      color: "text-rose-600",
      bg: "bg-rose-50",
      content: <>The Compliance Report exports an immutable, mathematically sound PDF audit suitable for regulatory submission and green-financing applications. The closure gap (<strong className="text-danger font-medium">{fmtPct(a.closure.rho)}</strong>) must be minimized to ensure the audit is accepted by lending institutions.</>,
    }
  ];

  return (
    <DashboardLayout title="Documentation & Methodology" subtitle="Understanding GreenArc's deterministic engine and compliance metrics">
      <div className="flex-1 min-h-0 flex flex-col gap-4">
        
        {/* Top summary bar */}
        <div className="fig-card shrink-0 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="fig-tile bg-brand-50 text-brand-700"><Question size={24} weight="fill" /></span>
            <div>
              <h2 className="text-[18px] font-medium text-black">Platform Reference Guide</h2>
              <p className="text-[13px] text-ui-muted">Operational context tailored for {a.facility.name} · {a.facility.district}</p>
            </div>
          </div>
          <a href="mailto:support@greenarc.com" className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2 text-[13px] font-medium text-neutral-700 hover:bg-neutral-100 transition-colors">
            <Lifebuoy size={18} /> Technical Support
          </a>
        </div>

        {/* Dynamic Grid filling the rest of the space */}
        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-full pb-2">
            {cards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <div key={idx} className="fig-card p-6 flex flex-col h-full">
                  <div className={`size-10 rounded-xl ${card.bg} ${card.color} flex items-center justify-center mb-4 shrink-0`}>
                    <Icon size={20} weight="fill" />
                  </div>
                  <h3 className="text-[16px] font-semibold text-black mb-3 shrink-0">{card.title}</h3>
                  <p className="text-[14px] text-ui-muted leading-[1.6] flex-1">
                    {card.content}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom navigation links */}
        <div className="shrink-0 grid gap-3 sm:grid-cols-3 pb-2">
          <Link to="/advisor" className="fig-card flex items-center justify-center gap-2 px-3 py-4 text-[14px] font-medium text-black">
            <Sparkle size={16} className="text-brand-600" /> Consult Circular Advisor
          </Link>
          <Link to="/reports" className="fig-card flex items-center justify-center gap-2 px-3 py-4 text-[14px] font-medium text-black">
            <FileText size={16} className="text-brand-600" /> Export Compliance Report
          </Link>
          <Link to="/trend" className="fig-card flex items-center justify-center gap-2 px-3 py-4 text-[14px] font-medium text-black">
            <ArrowSquareOut size={16} className="text-brand-600" /> View Trend & Benchmark
          </Link>
        </div>

      </div>
    </DashboardLayout>
  );
}
