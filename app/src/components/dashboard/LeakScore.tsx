import { Sparkle } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { useFigures, type AnalyzeTab } from "@/data/figures";
import { TierBadge } from "@/components/ui/pill";

const RING = ["#2B6BE2", "#80A6EE", "#C4D8FF"];

interface LeakScoreProps {
  onAnalyze: (tab?: AnalyzeTab) => void;
}

export function LeakScore({ onAnalyze }: LeakScoreProps) {
  const { lossProfile, topMeasure } = useFigures();
  const rings = lossProfile.rings;

  return (
    <div className="fig-card flex h-full min-h-0 flex-col p-5">
      <div className="mb-4 flex shrink-0 items-start justify-between">
        <div>
          <h3 className="text-[18px] font-medium leading-[1.4] text-black">Loss Profile</h3>
          <p className="text-[12px] leading-[1.55] text-ui-muted">Ranked findings, by abatement</p>
        </div>
        <span className="text-[12px] font-medium text-black">FAC-001</span>
      </div>

      <div className="relative flex-1 min-h-0">
        <div className="absolute inset-0 overflow-y-auto scrollbar-none flex flex-col pr-2">

        <button
          type="button"
          className="relative mx-auto my-4 size-48 shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          onClick={() => onAnalyze("performance")}
          aria-label="Open performance analysis"
        >
        <svg viewBox="0 0 100 100" className="-rotate-90 size-full" aria-hidden>
          <circle cx="50" cy="50" r="40" fill="none" stroke="#EFFEFA" strokeWidth="8" />
          <circle
            cx="50" cy="50" r="40" fill="none" stroke="#2B6BE2" strokeWidth="8"
            strokeDasharray={`${251.2 * rings[0].share} 251.2`} strokeLinecap="round"
          />
          <circle cx="50" cy="50" r="30" fill="none" stroke="#F6F8FA" strokeWidth="6" />
          <circle
            cx="50" cy="50" r="30" fill="none" stroke="#80A6EE" strokeWidth="6"
            strokeDasharray={`${188.4 * (rings[1]?.share ?? 0)} 188.4`} strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[28px] font-medium leading-none text-black">{lossProfile.total}</span>
          <span className="mt-1 text-[12px] text-ui-muted">{lossProfile.totalUnit}</span>
        </div>
      </button>

        <div className="mb-6 flex shrink-0 justify-between gap-2 px-1">
        {rings.map((r, i) => (
          <button
            key={r.id}
            type="button"
            className="min-w-0 text-center hover:opacity-80"
            onClick={() => onAnalyze(r.label === "L4" ? "cycle" : r.label === "L2" ? "runtime" : "performance")}
          >
            <div className="mb-1 flex items-center justify-center gap-1.5">
              <span className="size-2 shrink-0 rounded-full" style={{ background: RING[i] }} />
              <span className="text-[12px] text-ui-muted">{r.label}</span>
            </div>
            <span className="whitespace-nowrap text-[13px] font-medium text-black">{r.display} t</span>
            <TierBadge tier={r.tier} className="ml-1 align-middle" />
          </button>
        ))}
      </div>

        <div className="mt-auto shrink-0 rounded-xl bg-ui-page px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <Sparkle size={14} className="shrink-0 text-brand-600" />
              <p className="truncate text-[12px] text-ui-muted">
                <span className="font-medium text-black">{topMeasure.label}</span>
                {" · "}{topMeasure.saving}/yr · {topMeasure.payback}
              </p>
            </div>
            <Button variant="primary" size="small" className="shrink-0 text-[11px] px-2.5 py-1 h-7" onClick={() => onAnalyze("performance")}>
              Detail
            </Button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
