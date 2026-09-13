import { useState } from "react";
import {
  ArrowRight, Flame, Lightning, Package, Plant, Plus, Trash, Wind, X, Drop,
} from "@phosphor-icons/react";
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

const EMPTY: StreamForm = { id: "", source: "", target: "", kind: "material", value: "", unit: "t", destination: "" };

const KIND_META: Record<StreamKind, { label: string; color: string; bg: string; icon: typeof Lightning }> = {
  electricity: { label: "Electricity", color: "text-blue-600",   bg: "bg-blue-50 border-blue-200",   icon: Lightning },
  fuel:        { label: "Fuel",        color: "text-orange-600", bg: "bg-orange-50 border-orange-200", icon: Flame },
  material:    { label: "Material",    color: "text-amber-600",  bg: "bg-amber-50 border-amber-200",  icon: Package },
  heat:        { label: "Heat",        color: "text-red-600",    bg: "bg-red-50 border-red-200",      icon: Flame },
  waste:       { label: "Waste",       color: "text-neutral-600",bg: "bg-neutral-50 border-neutral-200", icon: Drop },
  product:     { label: "Product",     color: "text-success-700",bg: "bg-success-50 border-success-200", icon: Plant },
};

const UNIT_OPTIONS: Record<StreamKind, string[]> = {
  electricity: ["kWh", "MWh"],
  fuel:        ["L", "kg", "m3", "t"],
  material:    ["t", "kg"],
  heat:        ["MWh", "GJ", "kWh"],
  waste:       ["t", "kg"],
  product:     ["t", "kg"],
};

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
      quantity: { value: Number(form.value), unit: form.unit || "t" },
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

  // Count by kind for summary
  const kindCounts = streams.reduce<Record<string, number>>((acc, s) => {
    const k = String((s as { kind: unknown }).kind ?? "");
    acc[k] = (acc[k] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-4">
      {/* Header with kind summary */}
      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {Object.entries(kindCounts).map(([k, n]) => {
            const meta = KIND_META[k as StreamKind] ?? { label: k, color: "text-neutral-600", bg: "bg-neutral-50 border-neutral-200", icon: Package };
            const Ico = meta.icon;
            return (
              <span key={k} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium ${meta.bg} ${meta.color}`}>
                <Ico size={12} weight="fill" />
                {n} {meta.label.toLowerCase()}
              </span>
            );
          })}
          {streams.length === 0 && (
            <p className="text-[13px] text-ui-muted">Material, energy and waste flows between process units.</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setForm({ ...EMPTY })}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border-[1.5px] border-brand-400 bg-gradient-to-b from-brand-600 to-brand-400 px-3 text-[13px] font-medium text-white"
        >
          <Plus size={15} /> Add stream
        </button>
      </div>

      {streams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 py-14 text-center">
          <Lightning size={32} className="mx-auto mb-3 text-neutral-300" />
          <p className="text-[13px] font-medium text-neutral-500">No streams yet</p>
          <p className="mt-1 text-[12px] text-ui-muted">Add material, energy and waste flows to model your circular loops.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {streams.map((s) => {
            const sid = String((s as { id: unknown }).id ?? "");
            const kind = String((s as { kind: unknown }).kind ?? "") as StreamKind;
            const src = String((s as { source: unknown }).source ?? "");
            const tgt = String((s as { target: unknown }).target ?? "");
            const dest = String((s as { destination: unknown }).destination ?? "");
            const qty = (s as { quantity?: { value?: number; unit?: string } }).quantity;
            const meta = KIND_META[kind] ?? { label: kind, color: "text-neutral-600", bg: "bg-neutral-50 border-neutral-200", icon: Package };
            const Ico = meta.icon;
            return (
              <div key={sid} className={`flex items-center gap-3 rounded-xl border bg-white px-4 py-3 transition-colors hover:border-neutral-300 ${meta.bg.split(" ")[0].replace("bg-", "border-").replace("-50", "-100")}`}>
                <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${meta.bg} ${meta.color}`}>
                  <Ico size={16} weight="fill" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[13px] font-medium text-black">
                    <span className="truncate">{src}</span>
                    <ArrowRight size={12} className="shrink-0 text-neutral-400" />
                    <span className="truncate">{tgt}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[11px] font-medium capitalize ${meta.color}`}>{meta.label}</span>
                    <span className="text-[11px] text-ui-muted">·</span>
                    <span className="text-[11px] text-ui-muted">{qty?.value} {qty?.unit}</span>
                    {dest && dest !== "null" && (
                      <>
                        <span className="text-[11px] text-ui-muted">·</span>
                        <span className="text-[11px] text-ui-muted capitalize">{dest.replace(/_/g, " ")}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <button
                    type="button"
                    onClick={() => setForm({ id: sid, source: src, target: tgt, kind, value: String(qty?.value ?? ""), unit: qty?.unit ?? "t", destination: (dest === "null" ? "" : dest) as Destination | "" })}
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

      {error && <p className="text-[12px] text-red-500">{error}</p>}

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
                <select value={form.kind} onChange={(e) => { const k = e.target.value as StreamKind; setForm({ ...form, kind: k, unit: UNIT_OPTIONS[k][0] }); }} className="h-10 rounded-xl border border-neutral-300 px-3 text-[13px] outline-none focus:border-brand-400">
                  {KIND_OPTIONS.map((k) => <option key={k} value={k}>{KIND_META[k].label}</option>)}
                </select>
              </label>
              <div className="flex gap-2">
                <label className="flex flex-1 flex-col gap-1 text-[12px] font-medium text-neutral-600">
                  Quantity
                  <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="1200" className="h-10 rounded-xl border border-neutral-300 px-3 text-[13px] outline-none focus:border-brand-400" />
                </label>
                <label className="flex flex-col gap-1 text-[12px] font-medium text-neutral-600">
                  Unit
                  <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="h-10 w-24 rounded-xl border border-neutral-300 px-3 text-[13px] outline-none focus:border-brand-400">
                    {UNIT_OPTIONS[form.kind].map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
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
