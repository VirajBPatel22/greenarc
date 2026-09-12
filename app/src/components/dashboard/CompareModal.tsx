import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useFigures } from "@/data/figures";

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CompareModal({ isOpen, onClose }: CompareModalProps) {
  const navigate = useNavigate();
  const { secFigures } = useFigures();
  if (!isOpen) return null;

  const plantH = 128;
  const peerH = Math.round(plantH * (secFigures.benchmark / secFigures.value));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4">
      <div className="flex w-full max-w-[450px] flex-col overflow-hidden rounded-[20px] border border-neutral-300 bg-white shadow-2xl">
        <div className="p-6">
          <h2 className="text-[18px] font-medium text-black">SEC Benchmark Comparison</h2>
          <p className="mt-1 text-[13px] text-ui-muted">Your plant against the cluster benchmark.</p>

          <div className="mt-8 flex items-end gap-6">
            <div className="flex flex-1 flex-col items-center">
              <span className="mb-2 text-[32px] font-medium leading-none text-black">{secFigures.display}</span>
              <div className="w-full rounded-t-xl bg-brand-600" style={{ height: plantH }} />
              <p className="mt-3 text-[13px] font-medium text-black">Your plant</p>
              <p className="text-[12px] text-ui-muted">{secFigures.unit}</p>
            </div>
            <div className="flex flex-1 flex-col items-center">
              <span className="mb-2 text-[22px] font-medium leading-none text-neutral-700">{secFigures.benchmarkDisplay}</span>
              <div className="w-full rounded-t-xl bg-neutral-300" style={{ height: peerH }} />
              <p className="mt-3 text-[13px] font-medium text-neutral-700">Cluster avg</p>
              <p className="text-[12px] text-ui-muted">{secFigures.unit}</p>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-warning-200 bg-warning-50 p-4">
            <p className="text-[13px] leading-relaxed text-warning-700">
              Specific energy is <strong>{secFigures.gamma} higher</strong> than the cluster benchmark. Closing the gap recovers {secFigures.recoverable} a year.
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-neutral-300 bg-neutral-50 p-4">
          <Button variant="stroke" size="medium" onClick={onClose}>Close</Button>
          <Button variant="primary" size="medium" onClick={() => { onClose(); navigate("/advisor"); }}>
            View interventions
          </Button>
        </div>
      </div>
    </div>
  );
}
