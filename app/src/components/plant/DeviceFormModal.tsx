import { useEffect, useState } from "react";

import { FigModal } from "@/components/dashboard/FigModal";
import { Button } from "@/components/ui/button";
import { ApiError, OFFLINE } from "@/api/client";
import { nodeOf, type Node } from "@/api/facility";
import { patchLayout } from "@/api/layout";
import { createNode, updateNode } from "@/api/nodes";
import { DEFAULT_SLOT, KIND_LIBRARY, type Kind, type PlantUnit } from "@/data/plant";
import type { Tier } from "@/data/assessment";

/**
 * The device form is the demo. It submits a real schema.Node — code, name,
 * kind, and the three numbers Equation 1 runs on — and the engine either
 * recomputes or refuses it with a sentence, which is shown under the form
 * verbatim. Presentation (sprite, position, location) goes to the layout.
 *
 * The three decorative air-train units are not engine nodes; for them only
 * presentation is editable.
 */
interface DeviceFormModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (id: string) => void;
  unit?: PlantUnit | null;
}

const TIERS: { id: Tier; label: string }[] = [
  { id: "T1", label: "T1 · documented (nameplate, ±5%)" },
  { id: "T2", label: "T2 · derived (±15%)" },
  { id: "T3", label: "T3 · assumed (wide)" },
];

export function DeviceFormModal({ open, onClose, onSaved, unit }: DeviceFormModalProps) {
  const editing = Boolean(unit);
  const engine = unit ? unit.engine : true;
  const [label, setLabel] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [kind, setKind] = useState<Kind>("furnace");
  const [ratedKw, setRatedKw] = useState("");
  const [hours, setHours] = useState("");
  const [loadFactor, setLoadFactor] = useState("");
  const [tier, setTier] = useState<Tier>("T2");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setLabel(unit?.label ?? "");
    setName(unit?.name ?? "");
    setLocation(unit?.location ?? "");
    const stored = unit ? nodeOf(unit.id) : undefined;
    setKind(
      KIND_LIBRARY.find((k) => k.nodeClass === stored?.node_class)?.kind
        ?? KIND_LIBRARY.find((k) => k.type === unit?.type)?.kind
        ?? KIND_LIBRARY.find((k) => k.sprite === unit?.sprite)?.kind
        ?? "furnace",
    );
    setRatedKw(stored?.rated_kw != null ? String(stored.rated_kw) : "");
    setHours(stored?.hours_per_year != null ? String(stored.hours_per_year) : "");
    setLoadFactor(stored?.load_factor != null ? String(stored.load_factor) : "");
    setTier((stored?.tier as Tier | undefined) ?? "T2");
  }, [open, unit]);

  const k = KIND_LIBRARY.find((x) => x.kind === kind)!;
  const code = (label || k.kind).slice(0, 10).toUpperCase();

  const save = async () => {
    setError(null);
    const id = unit?.id ?? `u-${code.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
    const presentation = {
      label: code,
      sprite: k.sprite,
      callout: (k.sprite === "dryer" ? "none" : "right") as "none" | "right",
      location: location.trim() || "Undeclared",
      typeLabel: k.type,
    };

    if (!engine) {
      patchLayout(id, { x: unit?.x ?? DEFAULT_SLOT.x, y: unit?.y ?? DEFAULT_SLOT.y, ...presentation });
      onSaved(id);
      return;
    }

    if (OFFLINE) {
      setError("Offline snapshot — the backend is not reachable, so a nameplate cannot be assessed.");
      return;
    }

    const node: Node = {
      id,
      name: name.trim() || k.name,
      role: "process",
      node_class: k.nodeClass,
      rated_kw: ratedKw === "" ? null : Number(ratedKw),
      hours_per_year: hours === "" ? null : Number(hours),
      load_factor: loadFactor === "" ? null : Number(loadFactor),
      tier,
    };

    setBusy(true);
    try {
      if (editing) await updateNode(node);
      else await createNode(node);
      patchLayout(id, { x: unit?.x ?? DEFAULT_SLOT.x, y: unit?.y ?? DEFAULT_SLOT.y, ...presentation });
      onSaved(id);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "The backend did not answer.");
    } finally {
      setBusy(false);
    }
  };

  const field = "h-11 w-full rounded-xl border border-neutral-300 px-3 text-[14px] outline-none focus:border-brand-600";

  return (
    <FigModal open={open} onClose={onClose} labelledBy="device-form-title">
      <div className="flex flex-col gap-4">
        <div>
          <h2 id="device-form-title" className="text-[20px] font-medium text-black">
            {editing ? "Edit device" : "Add device"}
          </h2>
          <p className="mt-1 text-[14px] text-ui-muted">
            {engine
              ? "Nameplate rating × hours × load factor is what the balance closes against. Saving re-runs the assessment."
              : "A decorative unit on the compressed-air train. It is not on the bill; only how it is drawn can change."}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium">Device code</span>
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={k.kind.toUpperCase()} className={field} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium">Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={k.name} className={field} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium">Kind</span>
            <select value={kind} onChange={(e) => setKind(e.target.value as Kind)} className={field}>
              {KIND_LIBRARY.map((x) => <option key={x.kind} value={x.kind}>{x.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium">Location</span>
            <input value={location} onChange={(e) => setLocation(e.target.value)} className={field} />
          </label>
        </div>

        {engine && (
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
            <p className="mb-3 text-[13px] font-medium text-black">Nameplate rating</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-[12px] text-ui-muted">Rated power (kW)</span>
                <input inputMode="decimal" value={ratedKw} onChange={(e) => setRatedKw(e.target.value)} className={field} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] text-ui-muted">Hours per year</span>
                <input inputMode="numeric" value={hours} onChange={(e) => setHours(e.target.value)} className={field} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] text-ui-muted">Load factor (0–1)</span>
                <input inputMode="decimal" value={loadFactor} onChange={(e) => setLoadFactor(e.target.value)} className={field} />
              </label>
            </div>
            <label className="mt-3 block">
              <span className="mb-1.5 block text-[12px] text-ui-muted">Provenance of these three numbers</span>
              <select value={tier} onChange={(e) => setTier(e.target.value as Tier)} className={field}>
                {TIERS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </label>
            {ratedKw && hours && loadFactor && (
              <p className="mt-3 text-[12px] text-ui-muted">
                ≈ {Math.round(Number(ratedKw) * Number(hours) * Number(loadFactor)).toLocaleString("en-IN")} kWh a year attributable to this unit.
              </p>
            )}
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger-50 px-3 py-2 text-[13px] text-danger">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="stroke" size="small" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button variant="primary" size="small" onClick={() => void save()} disabled={busy}>
            {busy ? "Assessing…" : editing ? "Save" : "Add device"}
          </Button>
        </div>
      </div>
    </FigModal>
  );
}
