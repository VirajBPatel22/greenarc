import { useState } from "react";
import { ShieldCheck, Warning, XCircle } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useFigures } from "@/data/figures";
import { CompareModal } from "./CompareModal";

export function SECGauge() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { secFigures, balance } = useFigures();
  const over = secFigures.value > secFigures.benchmark;

  return (
    <div className="fig-card flex h-full min-h-0 flex-col gap-6 p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-[18px] font-medium leading-[1.4] text-black">Specific Energy</h3>
          <p className="text-[12px] leading-[1.55] text-ui-muted">From the billed period</p>
        </div>
        <span className={`inline-flex h-8 items-center gap-2 rounded-lg px-2 text-[12px] font-medium ${
          over ? "bg-warning-50 text-warning-700" : "bg-success-50 text-success-700"
        }`}>
          {over ? <Warning size={14} /> : <ShieldCheck size={14} />}
          {over ? "Above" : "Normal"}
        </span>
      </div>

      <Gauge value={secFigures.value} max={2000} benchmark={secFigures.benchmark} />

      <div className="flex items-end justify-between border-b border-neutral-200 pb-5">
        <div className="flex items-end gap-2">
          <span className="text-[32px] font-medium leading-[1.4] text-black">{secFigures.display}</span>
          <span className="pb-1 text-[16px] text-ui-muted">{secFigures.unit}</span>
        </div>
        <Button variant="primary" size="medium" onClick={() => setOpen(true)}>
          Compare
        </Button>
      </div>

      <div className="relative flex-1 min-h-0">
        <div className="absolute inset-0 overflow-y-auto scrollbar-none pr-2">
        <h4 className="mb-3 text-[16px] font-medium tracking-[-0.02em] text-black">Alert Information</h4>
        <Alert
          tone="warn"
          title="High SEC detected"
          lines={[
            `Current SEC: ${secFigures.display} ${secFigures.unit}`,
            `Cluster benchmark: ${secFigures.benchmarkDisplay} ${secFigures.unit}`,
          ]}
          body={`The plant is ${secFigures.gamma} less efficient than the cluster. Reaching the benchmark recovers ${secFigures.recoverable} a year.`}
        />
        <Alert
          tone="warn"
          title="Material energy-balance gap"
          lines={[
            `Unattributed: ${balance.gap} kWh`,
            `Share of bill: ${balance.rho}`,
          ]}
          body="No declared asset explains this residual. Typical causes are idle-running plant, undeclared load, or machines well below rated efficiency."
        />
        <button
          type="button"
          onClick={() => navigate("/action-plan")}
          className="mt-1 flex w-full items-start gap-3 rounded-xl bg-neutral-100 p-3 text-left"
        >
          <XCircle size={18} className="mt-1 shrink-0 text-danger" />
          <span>
            <span className="block text-[14px] font-medium text-black">Open the action plan</span>
            <span className="block text-[12px] leading-[1.55] text-ui-muted">
              Ranked measures, payback and scheme support.
            </span>
          </span>
        </button>
        </div>
      </div>

      <CompareModal isOpen={open} onClose={() => setOpen(false)} />
    </div>
  );
}

function Alert({
  tone, title, lines, body,
}: { tone: "warn" | "bad"; title: string; lines: string[]; body: string }) {
  const Icon = tone === "bad" ? XCircle : Warning;
  return (
    <div className="mb-3 flex gap-3 rounded-xl bg-neutral-100 p-3">
      <Icon size={18} className={`mt-1 shrink-0 ${tone === "bad" ? "text-danger" : "text-warning"}`} />
      <div>
        <p className="text-[14px] font-medium text-black">{title}</p>
        {lines.map((l) => (
          <p key={l} className="text-[12px] text-black">{l}</p>
        ))}
        <p className="mt-2 text-[12px] leading-[1.55] text-ui-muted">{body}</p>
      </div>
    </div>
  );
}

function Gauge({ value, max, benchmark }: { value: number; max: number; benchmark: number }) {
  const W = 292, H = 168, cx = W / 2, cy = 132, R = 96, SW = 14;
  const START = Math.PI, SWEEP = Math.PI;
  const at = (v: number) => START + SWEEP * Math.min(1, Math.max(0, v / max));
  const pt = (a: number, r: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  const arc = (from: number, to: number) => {
    const [x1, y1] = pt(from, R);
    const [x2, y2] = pt(to, R);
    return `M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`;
  };
  const needle = at(value);
  const [nx, ny] = pt(needle, R - 28);
  const ticks = [0, 500, 1000, 1500, 2000];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-[292px]" role="img" aria-label={`Specific energy ${value}`}>
      <path d={arc(START, START + SWEEP)} fill="none" stroke="#F6F8FA" strokeWidth={SW} strokeLinecap="round" />
      <path d={arc(START, at(Math.min(value, benchmark)))} fill="none" stroke="#2B6BE2" strokeWidth={SW} strokeLinecap="round" />
      {value > benchmark && (
        <path d={arc(at(benchmark), at(value))} fill="none" stroke="#FFBE4C" strokeWidth={SW} strokeLinecap="round" />
      )}
      {ticks.map((t) => {
        const a = at(t);
        const [x, y] = pt(a, R + 22);
        return (
          <text key={t} x={x} y={y} textAnchor="middle" fill="#000" fontSize="11" fontWeight="500" fontFamily="Inter, sans-serif">
            {t}
          </text>
        );
      })}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#2B6BE2" strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="6" fill="#000" />
    </svg>
  );
}
