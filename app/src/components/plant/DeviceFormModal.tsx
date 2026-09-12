import { useEffect, useState } from "react";
import { QrCode } from "@phosphor-icons/react";

import { FigModal } from "@/components/dashboard/FigModal";
import { Button } from "@/components/ui/button";
import { KIND_LIBRARY, type PlantUnit } from "@/data/plant";

interface DeviceFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (unit: PlantUnit) => void;
  unit?: PlantUnit | null;
}

export function DeviceFormModal({ open, onClose, onSave, unit }: DeviceFormModalProps) {
  const editing = Boolean(unit);
  const [label, setLabel] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [kind, setKind] = useState<(typeof KIND_LIBRARY)[number]["kind"]>("furnace");

  useEffect(() => {
    if (!open) return;
    setLabel(unit?.label ?? "U-NEW");
    setName(unit?.name ?? "");
    setLocation(unit?.location ?? "Undeclared");
    setKind(
      KIND_LIBRARY.find((k) => k.type === unit?.type)?.kind
        ?? KIND_LIBRARY.find((k) => k.sprite === unit?.sprite)?.kind
        ?? "furnace",
    );
  }, [open, unit]);

  const save = (fromFile?: string) => {
    const k = KIND_LIBRARY.find((x) => x.kind === kind)!;
    const code = (fromFile || label || k.kind).slice(0, 10).toUpperCase();
    const id = unit?.id ?? `u-${code.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
    onSave({
      id,
      label: code,
      name: (fromFile ? fromFile.replace(/\.[^.]+$/, "") : name).trim() || k.name,
      type: unit && k.sprite === unit.sprite ? unit.type : k.type,
      location: location.trim() || "Undeclared",
      kwh: unit?.kwh ?? 0,
      kwhDisplay: unit?.kwhDisplay ?? "unmeasured",
      share: unit?.share ?? "—",
      tier: unit?.tier ?? "T4",
      status: unit?.status ?? "Unmeasured",
      sprite: k.sprite,
      callout: k.sprite === "cooler" || k.sprite === "dryer" || k.sprite === "tank" ? "none" : "right",
      x: unit?.x ?? 280,
      y: unit?.y ?? 220,
      measures: unit?.measures ?? [],
    });
  };

  return (
    <FigModal open={open} onClose={onClose} labelledBy="device-form-title">
      <div className="flex flex-col gap-4">
        <div>
          <h2 id="device-form-title" className="text-[20px] font-medium text-black">
            {editing ? "Edit device" : "Add device"}
          </h2>
          <p className="mt-1 text-[14px] text-ui-muted">
            Nameplate only. Demand stays the assessment figure — new units are unmeasured until they appear on the bill.
          </p>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium">Device code</span>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="h-11 w-full rounded-xl border border-neutral-300 px-3 text-[14px] outline-none focus:border-brand-600"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11 w-full rounded-xl border border-neutral-300 px-3 text-[14px] outline-none focus:border-brand-600"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium">Kind</span>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as typeof kind)}
            className="h-11 w-full rounded-xl border border-neutral-300 px-3 text-[14px]"
          >
            {KIND_LIBRARY.map((k) => (
              <option key={k.kind} value={k.kind}>{k.name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium">Location</span>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="h-11 w-full rounded-xl border border-neutral-300 px-3 text-[14px] outline-none"
          />
        </label>
        {unit && unit.kwh > 0 && (
          <p className="rounded-xl bg-neutral-50 px-3 py-2 text-[13px] text-ui-muted">
            Demand {unit.kwhDisplay} · {unit.share} of attributable · {unit.tier} — not editable here.
          </p>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="stroke" size="small" onClick={onClose}>Cancel</Button>
          <Button variant="primary" size="small" onClick={() => save()}>
            {editing ? "Save" : "Add device"}
          </Button>
        </div>
        {!editing && (
          <>
            <p className="text-center text-[14px] font-medium text-black">Or</p>
            <label className="flex h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border-[1.5px] border-neutral-300 bg-neutral-100 text-[14px] font-medium text-black">
              <QrCode size={18} />
              Nameplate from file
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  save(file.name);
                }}
              />
            </label>
          </>
        )}
      </div>
    </FigModal>
  );
}
