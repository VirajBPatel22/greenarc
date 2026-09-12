import { useState } from "react";
import { X } from "@phosphor-icons/react";
import { post, put, FACILITY_ID } from "@/api/client";
import { refreshFacility } from "@/api/facility";

interface BillingModalProps {
  open: boolean;
  onClose: () => void;
}

export function BillingModal({ open, onClose }: BillingModalProps) {
  const [label, setLabel] = useState("");
  const [kwh, setKwh] = useState("");
  const [tariff, setTariff] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSave() {
    if (!label.trim() || !kwh) { setError("Label and billed kWh are required."); return; }
    setSaving(true); setError(null);
    const period = {
      label: label.trim(),
      electricity: kwh ? { value: Number(kwh), unit: "kWh" } : null,
      amount: tariff ? { value: Number(tariff), unit: "INR/kWh" } : null,
      fuel: {},
    };
    try {
      try {
        await post(`/facilities/${FACILITY_ID}/billing`, period);
      } catch (e: unknown) {
        if ((e as { status?: number }).status === 409) {
          await put(`/facilities/${FACILITY_ID}/billing/${encodeURIComponent(label.trim())}`, period);
        } else throw e;
      }
      await refreshFacility();
      setLabel(""); setKwh(""); setTariff("");
      onClose();
    } catch (e: unknown) {
      setError((e as Error).message ?? "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-black">Add / Edit Billing Period</h2>
          <button type="button" onClick={onClose} className="grid size-8 place-items-center rounded-lg text-neutral-400 hover:bg-neutral-100"><X size={16} /></button>
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-[12px] font-medium text-neutral-600">
            Period label (e.g. "Q1 2026")
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Q1 2026" className="h-10 rounded-xl border border-neutral-300 px-3 text-[13px] outline-none focus:border-brand-400" />
          </label>
          <label className="flex flex-col gap-1 text-[12px] font-medium text-neutral-600">
            Billed kWh
            <input type="number" value={kwh} onChange={(e) => setKwh(e.target.value)} placeholder="888000" className="h-10 rounded-xl border border-neutral-300 px-3 text-[13px] outline-none focus:border-brand-400" />
          </label>
          <label className="flex flex-col gap-1 text-[12px] font-medium text-neutral-600">
            Tariff ₹/kWh <span className="font-normal text-neutral-400">(optional)</span>
            <input type="number" step="0.01" value={tariff} onChange={(e) => setTariff(e.target.value)} placeholder="7.50" className="h-10 rounded-xl border border-neutral-300 px-3 text-[13px] outline-none focus:border-brand-400" />
          </label>
        </div>

        {error && <p className="mt-3 text-[12px] text-red-500">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-9 rounded-xl border border-neutral-300 px-4 text-[13px] font-medium text-neutral-700 hover:bg-neutral-50">Cancel</button>
          <button type="button" onClick={handleSave} disabled={saving} className="h-9 rounded-xl bg-brand-600 px-4 text-[13px] font-medium text-white disabled:opacity-50 hover:bg-brand-700">
            {saving ? "Saving…" : "Save period"}
          </button>
        </div>
      </div>
    </div>
  );
}
