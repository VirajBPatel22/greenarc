import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CaretDown, ShieldCheck, Warning } from "@phosphor-icons/react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

import { useAssessment } from "@/api/assessment";
import { fmtInt, fmtPct, type Assessment } from "@/data/assessment";
import { useFigures, type AnalyzeTab, type Figures } from "@/data/figures";
import { FigModal } from "./FigModal";

const TABS: { id: AnalyzeTab; label: string }[] = [
  { id: "cycle", label: "Cycle Count" },
  { id: "runtime", label: "Runtime Hours" },
  { id: "performance", label: "Performance" },
];

const FACILITY = "FAC-001";

interface AnalysisModalProps {
  isOpen: boolean;
  tab: AnalyzeTab;
  onTab: (tab: AnalyzeTab) => void;
  onClose: () => void;
  onOptimize: () => void;
  initialDevice?: string;
}

export function AnalysisModal({
  isOpen, tab, onTab, onClose, onOptimize, initialDevice = FACILITY,
}: AnalysisModalProps) {
  const [device, setDevice] = useState(initialDevice);
  const a = useAssessment();
  const figures = useFigures();
  const { balance, explainedShare } = figures;
  useEffect(() => {
    if (isOpen) setDevice(initialDevice);
  }, [isOpen, initialDevice]);
  const devices = useMemo(
    () => [
      { id: FACILITY, name: a.facility.name, label: FACILITY },
      ...a.closure.perAsset.map((x) => ({
        id: x.nodeId,
        name: x.name,
        label: x.nodeId.replace("u-", "").toUpperCase(),
      })),
    ],
    [a],
  );
  const selected = devices.find((d) => d.id === device) ?? devices[0];
  const asset = a.closure.perAsset.find((x) => x.nodeId === device);
  const rows = rowsFor(tab, a, figures, asset);
  const title = titleFor(tab);
  const ticks = 50;
  const filled = Math.round((explainedShare.current / 100) * ticks);
  const healthy = !balance.isMaterial;

  return (
    <FigModal open={isOpen} onClose={onClose} labelledBy="analyze-title">
      <div className="flex flex-col gap-5">
        <div>
          <h2 id="analyze-title" className="text-[20px] font-medium leading-[1.4] text-black">
            Performance Analyze
          </h2>
          <p className="mt-1.5 text-[14px] leading-[1.55] text-ui-muted">
            {blurbFor(tab)}
          </p>
        </div>

        <div className="flex gap-1.5 rounded-xl border border-neutral-300 bg-neutral-100 p-2">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onTab(t.id)}
                className={
                  active
                    ? "h-8 flex-1 rounded-lg bg-gradient-to-b from-brand-600 to-brand-400 px-3 text-[14px] font-medium text-white"
                    : "h-8 flex-1 rounded-lg px-3 text-[14px] font-medium text-black hover:bg-white/70"
                }
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div>
          <p className="mb-1.5 text-[16px] font-medium tracking-[-0.02em] text-black">Device</p>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                className="flex h-12 w-full items-center gap-2 rounded-lg border border-neutral-300 bg-brand-50 px-3 text-left text-[14px] font-medium text-black"
              >
                <span className="min-w-0 flex-1 truncate">
                  {selected.label} · {selected.name}
                </span>
                <CaretDown size={24} className="shrink-0 text-neutral-700" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="start"
                sideOffset={6}
                className="z-[60] w-[var(--radix-dropdown-menu-trigger-width)] overflow-hidden rounded-xl border border-neutral-300 bg-white p-1 shadow-xl"
              >
                {devices.map((d) => (
                  <DropdownMenu.Item
                    key={d.id}
                    className="cursor-pointer rounded-lg px-3 py-2 text-[14px] font-medium text-black outline-none hover:bg-neutral-50"
                    onSelect={() => setDevice(d.id)}
                  >
                    {d.label} · {d.name}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>

        <div className="rounded-r-xl border-l-[3px] border-brand-600 bg-neutral-100 p-3">
          <p className="text-[16px] font-medium tracking-[-0.02em] text-black">{title}</p>
          <p className="mb-3 text-[14px] leading-[1.55] text-neutral-600">{selected.label}</p>
          <div className="flex flex-col gap-1 rounded-lg border border-neutral-300 bg-white p-3">
            {rows.map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3">
                <span className="text-[14px] font-medium text-black">{row.label}</span>
                <span className="text-[18px] leading-[1.55] text-ui-muted">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-neutral-300 bg-neutral-100 p-3">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <p className="text-[16px] font-medium tracking-[-0.02em] text-black">Balance explained</p>
              <p className="text-[14px] leading-[1.55] text-ui-muted">
                Share of billed kWh the asset register accounts for
              </p>
            </div>
            <span className={`inline-flex h-6 items-center gap-1 rounded-lg px-2 text-[12px] font-medium ${
              healthy ? "bg-success-50 text-success-700" : "bg-warning-50 text-warning-700"
            }`}>
              {healthy ? <ShieldCheck size={14} /> : <Warning size={14} />}
              {healthy ? "In band" : "Material gap"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-[26px] min-w-0 flex-1 gap-0.5">
              {Array.from({ length: ticks }, (_, i) => (
                <span
                  key={i}
                  className={
                    i < filled
                      ? "min-w-px flex-1 rounded-sm bg-gradient-to-r from-brand-600 to-brand-200"
                      : "min-w-px flex-1 rounded-sm bg-white"
                  }
                />
              ))}
            </div>
            <span className="shrink-0 text-[20px] font-medium leading-[1.4] text-black">
              {explainedShare.current}%
            </span>
          </div>
        </div>

        <div className="flex gap-6">
          <button
            type="button"
            onClick={onClose}
            className="flex h-12 flex-1 items-center justify-center rounded-xl border border-neutral-300 bg-neutral-100 text-[16px] text-black hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onOptimize}
            className="flex h-12 flex-1 items-center justify-center gap-3 rounded-xl border-[1.5px] border-brand-400 bg-gradient-to-b from-brand-600 to-brand-400 text-[16px] font-medium tracking-[-0.02em] text-white hover:from-brand-600 hover:to-brand-500"
          >
            <ArrowLeft size={18} />
            Optimize
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </FigModal>
  );
}

function blurbFor(tab: AnalyzeTab) {
  if (tab === "cycle") return "Billed vs attributable demand — the residual is the leak the bill cannot name.";
  if (tab === "runtime") return "Specific energy against the cluster benchmark, and kWh that would come back if the gap closed.";
  return "What the ranked findings and the MACC bundle do to emissions and rupees.";
}

function titleFor(tab: AnalyzeTab) {
  if (tab === "cycle") return "Energy balance";
  if (tab === "runtime") return "SEC vs cluster";
  return "Facility performance";
}

function rowsFor(
  tab: AnalyzeTab,
  a: Assessment,
  { balance, secFigures, explainedShare, kpi }: Figures,
  asset?: { name: string; kwh: number },
): { label: string; value: string }[] {
  if (tab === "cycle") {
    if (asset) {
      const share = asset.kwh / a.closure.attributableKwh;
      return [
        { label: "This asset", value: `${fmtInt(asset.kwh)} kWh` },
        { label: "Share of attributable", value: fmtPct(share) },
        { label: "Facility residual", value: `${balance.gap} kWh` },
      ];
    }
    return [
      { label: "Billed", value: `${balance.billed} kWh` },
      { label: "Attributable", value: `${balance.attributable} kWh` },
      { label: "Residual", value: `${balance.gap} kWh` },
    ];
  }
  if (tab === "runtime") {
    return [
      { label: "SEC", value: `${secFigures.display} ${secFigures.unit}` },
      { label: "Cluster benchmark", value: `${secFigures.benchmarkDisplay} ${secFigures.unit}` },
      { label: "Recoverable", value: secFigures.recoverable },
    ];
  }
  return [
    { label: "Balance explained", value: `${explainedShare.current}%` },
    { label: "SEC vs benchmark", value: secFigures.gamma },
    { label: "Baseline emissions", value: `${kpi.emissions.value} tCO₂e` },
    { label: "Annual output", value: explainedShare.output },
    { label: "Identified saving", value: kpi.freeAbatement.value },
  ];
}
