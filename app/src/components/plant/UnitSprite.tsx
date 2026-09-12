import type { UnitSprite as Kind } from "@/data/plant";
import { MAP_BOX, SPRITE_SRC } from "@/data/plant";

const BOX = {
  map: { w: 73, h: 68 },
  card: { w: 93, h: 100 },
  detail: { w: 183, h: 196 },
  list: { w: 32, h: 32 },
} as const;

interface UnitSpriteProps {
  kind: Kind;
  size: keyof typeof BOX;
  selected?: boolean;
  className?: string;
}

/** Figma Comp01 leaf in the kit boxes; train assets keep their own map crops. */
export function UnitSprite({ kind, size, selected, className }: UnitSpriteProps) {
  const { w, h } = size === "map" ? MAP_BOX[kind] : BOX[size];
  return (
    <span
      className={`relative block overflow-hidden ${selected ? "ring-2 ring-brand-600" : ""} ${className ?? ""}`}
      style={{ width: w, height: h }}
    >
      <img
        src={SPRITE_SRC[kind]}
        alt=""
        draggable={false}
        width={w}
        height={h}
        className="absolute inset-0 size-full object-contain object-bottom"
      />
    </span>
  );
}
