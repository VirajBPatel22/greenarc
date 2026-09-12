import { ArrowUpRight, PencilSimple } from "@phosphor-icons/react";

import { StatusChip } from "@/components/chrome/StatusChip";
import type { PlantUnit } from "@/data/plant";
import { UnitSprite } from "./UnitSprite";

interface DeviceCardProps {
  unit: PlantUnit;
  selected?: boolean;
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
  onEdit?: (id: string) => void;
}

export function DeviceCard({ unit, selected, onSelect, onOpen, onEdit }: DeviceCardProps) {
  return (
    <article
      className={`overflow-hidden rounded-xl border bg-neutral-100 ${selected ? "border-brand-400 ring-2 ring-brand-100" : "border-neutral-300"}`}
      onClick={() => onSelect(unit.id)}
    >
      <div className="flex items-center justify-between gap-3 bg-gradient-to-t from-brand-400 to-brand-200 p-3">
        <span className="min-w-0 truncate text-[14px] font-medium text-white">{unit.label}</span>
        <StatusChip status={unit.status} />
      </div>
      <div className="flex flex-col items-center gap-5 px-3 pb-4 pt-5">
        <UnitSprite kind={unit.sprite} size="card" />
        <dl className="w-full space-y-1.5 text-[12px] leading-[1.55]">
          <Row label="Name" value={unit.name} />
          <Row label="Type" value={unit.type} />
          <Row label="Location" value={unit.location} />
          <Row label="Demand" value={unit.kwhDisplay} />
          <Row label="Provenance" value={unit.tier} />
        </dl>
        <div className="flex w-full gap-2">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onEdit(unit.id); }}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white text-[14px] font-medium text-black"
            >
              <PencilSimple size={16} />
              Edit
            </button>
          )}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onOpen(unit.id); }}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border-[1.5px] border-brand-400 bg-gradient-to-b from-brand-600 to-brand-400 text-[14px] font-medium text-white"
          >
            <ArrowUpRight size={18} />
            View
          </button>
        </div>
      </div>
    </article>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-[102px] shrink-0 font-medium text-black">{label}</dt>
      <dd className="min-w-0 flex-1 text-ui-muted">{value}</dd>
    </div>
  );
}
