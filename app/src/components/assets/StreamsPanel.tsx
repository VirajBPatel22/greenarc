import { useState } from "react";
import { Plus, Trash, X } from "@phosphor-icons/react";
import { post, put, del, FACILITY_ID } from "@/api/client";
import { useFacility, refreshFacility } from "@/api/facility";

const KIND_OPTIONS = ["electricity", "fuel", "material", "heat", "waste", "product"] as const;
type StreamKind = typeof KIND_OPTIONS[number];

const DEST_OPTIONS = ["landfill", "drain", "flare", "vented", "sold", "reused_internally", "product"] as const;
type Destination = typeof DEST_OPTIONS[number];

interface StreamForm {
  id: string;
  source: string;
  target: string;
  kind: StreamKind;
  value: string;
  unit: string;
  destination: Destination | "";
}

const EMPTY: StreamForm = { id: "", source: "", target: "", kind: "material", value: "", unit: "t/yr", destination: "" };

export function StreamsPanel() {
  const facility = useFacility();
  const streams = (facility?.streams ?? []) as Record<string, unknown>[];
  const [form, setForm] = useState<StreamForm | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!form) return;
    if (!form.id.trim() || !form.source.trim() || !form.target.trim() || !form.value) {
      setError("ID, source, target and quantity are required."); return;
    }
    setSaving(true); setError(null);
    const payload = {
      id: form.id.trim(),
      source: form.source.trim(),
      target: form.target.trim(),
      kind: form.kind,
      quantity: { value: Number(form.value), unit: form.unit || "t/yr" },
      destination: form.destination || null,
    };
    try {
      const exists = streams.some((s) => (s as { id: string }).id === form.id.trim());
      if (exists) {
        await put(`/facilities/${FACILITY_ID}/streams/${encodeURIComponent(form.id.trim())}`, payload);
      } else {
        await post(`/facilities/${FACILITY_ID}/streams`, payload);
      }
      await refreshFacility();
      setForm(null);
    } catch (e: unknown) {
      setError((e as Error).message ?? "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(sid: string) {
    setDeleting(sid);
    try {
      await del(`/facilities/${FACILITY_ID}/streams/${encodeURIComponent(sid)}`);
      await refreshFacility();
    } catch (e: unknown) {
      setError((e as Error).message ?? "Delete failed.");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-ui-muted">Material, energy and waste flows between process units.</p>
        <button
          type="button"
          onClick={() => setForm({ ...EMPTY })}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border-[1.5px] border-brand-400 bg-gradient-to-b from-brand-600 to-brand-400 px-3 text-[13px] font-medium text-white"
        >
          <Plus size={15} /> Add stream
        </button>
      </div>

      {streams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 py-12 text-center text-[13px] text-ui-muted">
          No streams yet. Add one to start modelling material and energy flows.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {streams.map((s) => {
            const sid = String((s as { id: unknown }).id ?? "");
            const kind = String((s as { kind: unknown }).kind ?? "");
            const src = String((s as { source: unknown }).source ?? "");
            const tgt = String((s as { target: unknown }).target ?? "");
            const qty = (s as { quantity?: { value?: number; unit?: string } }).quantity;
            return (
              <div key={sid} className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-black">{src} → {tgt}</p>
                  <p className="text-[12px] text-ui-muted capitalize">{kind} · {qty?.value} {qty?.unit}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0 ml-3">
                  <button
                    type="button"
                    onClick={() => setForm({ id: sid, source: src, target: tgt, kind: kind as StreamKind, value: String(qty?.value ?? ""), unit: qty?.unit ?? "t/yr", destination: "" })}
                    className="rounded-lg px-2 py-1 text-[12px] text-ui-muted hover:bg-neutral-50 hover:text-black"
                  >Edit</button>
                  <button
                    type="button"
                    onClick={() => handleDelete(sid)}
                    disabled={deleting === sid}
                    className="grid size-7 place-items-center rounded-lg text-neutral-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
                  ><Trash size={14} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Form modal */}
      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setForm(null)}>
          <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-black">Stream</h2>
              <button type="button" onClick={() => setForm(null)} className="grid size-8 place-items-center rounded-lg text-neutral-400 hover:bg-neutral-100"><X size={16} /></button>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { label: "Stream ID", key: "id", placeholder: "s-scrap-01" },
                { label: "Source (node ID or 'external')", key: "source", placeholder: "MELT-01" },
                { label: "Target (node ID or 'external')", key: "target", placeholder: "external" },
              ].map(({ label, key, placeholder }) => (
                <label key={key} className="flex flex-col gap-1 text-[12px] font-medium text-neutral-600">
                  {label}
                  <input value={(form as unknown as Record<string, string>)[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder} className="h-10 rounded-xl border border-neutral-300 px-3 text-[13px] outline-none focus:border-brand-400" />
                </label>
              ))}
              <label className="flex flex-col gap-1 text-[12px] font-medium text-neutral-600">
                Kind
                <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as StreamKind })} className="h-10 rounded-xl border border-neutral-300 px-3 text-[13px] outline-none focus:border-brand-400">
                  {KIND_OPTIONS.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </label>
              <div className="flex gap-2">
                <label className="flex flex-1 flex-col gap-1 text-[12px] font-medium text-neutral-600">
                  Quantity
                  <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="1200" className="h-10 rounded-xl border border-neutral-300 px-3 text-[13px] outline-none focus:border-brand-400" />
                </label>
                <label className="flex flex-col gap-1 text-[12px] font-medium text-neutral-600">
                  Unit
                  <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="t/yr" className="h-10 w-24 rounded-xl border border-neutral-300 px-3 text-[13px] outline-none focus:border-brand-400" />
                </label>
              </div>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-neutral-600">
                Destination <span className="font-normal text-neutral-400">(for waste/output)</span>
                <select value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value as Destination })} className="h-10 rounded-xl border border-neutral-300 px-3 text-[13px] outline-none focus:border-brand-400">
                  <option value="">— none —</option>
                  {DEST_OPTIONS.map((d) => <option key={d} value={d}>{d.replace(/_/g, " ")}</option>)}
                </select>
              </label>
            </div>
            {error && <p className="mt-3 text-[12px] text-red-500">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="h-9 rounded-xl border border-neutral-300 px-4 text-[13px] font-medium text-neutral-700 hover:bg-neutral-50">Cancel</button>
              <button type="button" onClick={handleSave} disabled={saving} className="h-9 rounded-xl bg-brand-600 px-4 text-[13px] font-medium text-white disabled:opacity-50 hover:bg-brand-700">
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
