import { Factory, Lightning, Coins, Pulse } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";

import { useFigures, type AnalyzeTab } from "@/data/figures";
import { TierBadge, type Tier } from "@/components/ui/pill";

interface KPIGridProps {
  onAnalyze: (tab?: AnalyzeTab) => void;
}

export function KPIGrid({ onAnalyze }: KPIGridProps) {
  const { kpi, secFigures, balance } = useFigures();
  return (
    <div className="dash-kpis mt-2">
      <Metric
        icon={Factory}
        label="Annual Emissions"
        note={kpi.emissions.note}
        value={kpi.emissions.value}
        unit={kpi.emissions.unit}
        tier={kpi.emissions.tier}
        onClick={() => onAnalyze("performance")}
      />
      <Metric
        icon={Lightning}
        label="Specific Energy"
        note="Against cluster benchmark"
        value={secFigures.gamma}
        unit="over"
        tier={secFigures.tier}
        onClick={() => onAnalyze("runtime")}
      />
      <Metric
        icon={Coins}
        label="Identified Saving"
        note={kpi.freeAbatement.note}
        value={kpi.freeAbatement.value}
        unit={kpi.freeAbatement.unit}
        tier={kpi.freeAbatement.tier}
        onClick={() => onAnalyze("performance")}
      />
      <StatusCard onClick={() => onAnalyze("cycle")} leaking={balance.isMaterial} value={kpi.closureGap.value} />
    </div>
  );
}

function Metric({
  icon: Ico, label, note, value, unit, tier, onClick,
}: {
  icon: Icon;
  label: string;
  note?: string;
  value: string;
  unit?: string;
  tier: Tier;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="fig-card flex min-h-[120px] flex-col gap-5 p-4 text-left hover:border-brand-200">
      <div className="flex items-center gap-3">
        <span className="fig-tile">
          <Ico size={24} />
        </span>
        <div className="min-w-0">
          <h3 className="text-[18px] font-medium leading-[1.4] text-black">{label}</h3>
          {note && <p className="truncate text-[12px] leading-[1.55] text-ui-muted">{note}</p>}
        </div>
      </div>
      <div className="flex items-end gap-2">
        <span className="text-[24px] font-medium leading-none text-black">{value}</span>
        {unit && <span className="text-[14px] leading-[1.55] text-ui-muted">{unit}</span>}
        <TierBadge tier={tier} className="ml-auto self-center" />
      </div>
    </button>
  );
}

function StatusCard({ onClick, leaking, value }: { onClick: () => void; leaking: boolean; value: string }) {
  return (
    <button type="button" onClick={onClick} className="fig-card flex min-h-[120px] flex-col gap-5 p-4 text-left hover:border-brand-200">
      <div className="flex items-center gap-3">
        <span className="fig-tile">
          <Pulse size={24} />
        </span>
        <h3 className="text-[18px] font-medium leading-[1.4] text-black">Closure Gap</h3>
      </div>
      <div
        className={
          leaking
            ? "mt-auto flex min-h-7 w-full items-center justify-center rounded-lg bg-warning-50 text-[18px] font-medium text-warning-700"
            : "mt-auto flex min-h-7 w-full items-center justify-center rounded-lg bg-success-50 text-[18px] font-medium text-success-700"
        }
      >
        {value}
      </div>
    </button>
  );
}
