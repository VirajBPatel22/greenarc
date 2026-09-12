import { ArrowUpRight, PencilSimple } from "@phosphor-icons/react";

import { StatusChip } from "@/components/chrome/StatusChip";
import { Button } from "@/components/ui/button";
import { SPRITE_SRC, type PlantUnit } from "@/data/plant";

interface UnitCardProps {
  unit: PlantUnit;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
}

export function UnitCard({ unit, onView, onEdit }: UnitCardProps) {
  const last = unit.measures[0]?.label ?? "None on the MACC";
  return (
    <article className="fig-card flex flex-col overflow-hidden">
      <header className="flex items-center justify-between gap-3 bg-brand-500 px-4 py-3 text-white">
        <span className="min-w-0 truncate text-[14px] font-medium">{unit.label}</span>
        <StatusChip status={unit.status} />
      </header>
      <div className="grid h-40 place-items-center bg-neutral-50">
        <img src={SPRITE_SRC[unit.sprite]} alt="" className="max-h-32 max-w-[70%] object-contain" />
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4 text-[13px]">
        <Row k="Name" v={unit.name} />
        <Row k="Type" v={unit.type} />
        <Row k="Location" v={unit.location} />
        <Row k="Demand" v={unit.kwhDisplay} />
        <Row k="Share" v={unit.share} />
        <Row k="Last action" v={last} />
        <div className="mt-2 flex gap-2">
          <Button
            variant="stroke"
            size="small"
            className="flex-1 gap-1.5"
            onClick={() => onEdit(unit.id)}
          >
            <PencilSimple size={14} /> Edit
          </Button>
          <Button variant="primary" size="small" className="flex-1 gap-1.5" onClick={() => onView(unit.id)}>
            <ArrowUpRight size={14} /> View
          </Button>
        </div>
      </div>
    </article>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="font-medium text-black">{k}</span>
      <span className="text-right text-ui-muted">{v}</span>
    </div>
  );
}
