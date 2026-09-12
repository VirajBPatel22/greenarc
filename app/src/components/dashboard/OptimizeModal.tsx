import { useId } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Lightning, Sparkle } from "@phosphor-icons/react";

import { useAssessment } from "@/api/assessment";
import { useFigures } from "@/data/figures";
import { FigModal } from "./FigModal";

interface OptimizeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OptimizeModal({ isOpen, onClose }: OptimizeModalProps) {
  const navigate = useNavigate();
  const a = useAssessment();
  const { explainedShare } = useFigures();
  return (
    <FigModal open={isOpen} onClose={onClose} labelledBy="optimize-title">
      <div className="flex flex-col gap-5">
        <div>
          <h2 id="optimize-title" className="flex items-center gap-2 text-[20px] font-medium leading-[1.4] text-black">
            Optimize Result
            <Lightning size={18} weight="fill" className="text-warning" />
          </h2>
          <p className="mt-1.5 text-[14px] leading-[1.55] text-ui-muted">
            What the ranked MACC bundle does to the billed residual — cited measures only.
          </p>
        </div>

        <div className="flex items-center justify-center gap-8 px-6 py-2">
          <ScoreRing pct={explainedShare.current} />
          <ArrowRight size={22} className="shrink-0 text-brand-400" />
          <ScoreRing pct={explainedShare.afterBundle} />
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-neutral-300 bg-neutral-100 p-3">
          {explainedShare.measures.map((m) => (
            <div key={m.key} className="flex gap-3">
              <span className="mt-1.5 size-3 shrink-0 rounded-full bg-brand-600" />
              <div className="min-w-0">
                <p className="text-[16px] font-medium tracking-[-0.02em] text-black">{m.label}</p>
                <p className="text-[14px] leading-[1.55] text-ui-muted">{m.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div>
          <p className="mb-3 text-[18px] font-medium leading-[1.4] text-black">Expected Impact</p>
          <div className="grid grid-cols-3 gap-5">
            <Impact label="Balance explained" value={`${explainedShare.afterBundle}`} unit="%" />
            <Impact label="Abatement" value={explainedShare.abatement.split(" ")[0]} unit="tCO₂e/yr" />
            <Impact label="Identified saving" value={explainedShare.annualSaving} unit="/ yr" />
          </div>
          <p className="mt-2 text-[12px] text-ui-muted">
            {Math.round(a.bundle.paybackMonths)} month payback · {explainedShare.energySaved} recovered
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => { onClose(); navigate("/advisor?topic=optimize"); }}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white text-[16px] font-medium text-brand-600 hover:bg-neutral-50"
          >
            <Sparkle size={18} weight="fill" />
            Open in Circular Advisor
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border-[1.5px] border-brand-400 bg-gradient-to-b from-brand-600 to-brand-400 text-[16px] font-medium tracking-[-0.02em] text-white hover:from-brand-600 hover:to-brand-500"
          >
            <ArrowLeft size={18} />
            Done
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </FigModal>
  );
}

function ScoreRing({ pct }: { pct: number }) {
  const id = useId();
  const size = 114;
  const r = 48;
  const c = 2 * Math.PI * r;
  const filled = (pct / 100) * c;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90 size-full" aria-hidden>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2B6BE2" />
            <stop offset="100%" stopColor="#80A6EE" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ECEFF3" strokeWidth="8" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="8"
          strokeDasharray={`${filled} ${c}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center gap-1">
        <span className="text-[27px] font-medium leading-none text-brand-600">{pct}</span>
        <span className="text-[12px] leading-none text-ui-muted">%</span>
      </div>
    </div>
  );
}

function Impact({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="min-w-0 rounded-[10px] border border-neutral-300 bg-white px-3 py-2">
      <p className="text-[16px] font-medium tracking-[-0.02em] text-black">{label}</p>
      <p className="mt-1.5 flex items-end gap-2">
        <span className="text-[18px] font-medium leading-[1.4] text-brand-600">{value}</span>
        <span className="text-[14px] leading-[1.55] text-ui-muted">{unit}</span>
      </p>
    </div>
  );
}
