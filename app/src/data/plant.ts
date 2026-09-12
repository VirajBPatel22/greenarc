/**
 * Plant-flow units. Identity and figures come from the engine; positions and
 * sprites from the layout the server keeps (app/src/api/layout.ts), with the
 * Figma compressor-grid layout (20134:1503) as the default for the fixture's
 * nodes.
 */
import { layoutStore, type Layout, type LayoutEntry } from "@/api/layout";

import { current, fmtInt, fmtPct, type Assessment, type Tier } from "./assessment";

export type UnitStatus = "Running" | "Warning" | "Unmeasured";
export type UnitSprite = "beige" | "blue" | "cooler" | "dryer" | "tank";
export type CalloutSide = "left" | "right" | "none";

/** Map-leaf boxes. Comp01 is 73×68; train assets keep their Figma crops. */
export const MAP_BOX: Record<UnitSprite, { w: number; h: number }> = {
  beige: { w: 73, h: 68 },
  blue: { w: 73, h: 68 },
  cooler: { w: 88, h: 76 },
  dryer: { w: 42, h: 84 },
  tank: { w: 46, h: 112 },
};

export const SPRITE_SRC: Record<UnitSprite, string> = {
  beige: "/plant/unit-beige.png",
  blue: "/plant/unit-blue.png",
  cooler: "/plant/cooler.png",
  dryer: "/plant/dryer.png",
  tank: "/plant/tank.png",
};

export interface PlantUnit {
  id: string;
  label: string;
  name: string;
  type: string;
  location: string;
  kwh: number;
  kwhDisplay: string;
  share: string;
  tier: Tier;
  status: UnitStatus;
  sprite: UnitSprite;
  callout: CalloutSide;
  x: number;
  y: number;
  measures: { key: string; label: string; detail: string; family: string }[];
  /** True when the engine computes a demand for it — i.e. it is a schema.Node. */
  engine: boolean;
}

export interface Point { x: number; y: number }
export interface Pipe {
  id: string;
  points: Point[];
  length?: number;
  connectedTo?: string[];
}

/** Design space for the plant canvas — Figma 20134:1503 proportions. */
export const PLANT_VIEW = { w: 700, h: 720 };

/** Figma positions for the fixture's four billed nodes. A layout entry overrides any field. */
const TYPES: Record<string, {
  type: string; sprite: UnitSprite; label: string;
  x: number; y: number; callout: CalloutSide;
}> = {
  "u-melt": { type: "Process / melting", sprite: "beige", label: "MELT-01", x: 500, y: 128, callout: "right" },
  "u-hold": { type: "Process / holding", sprite: "beige", label: "HOLD-01", x: 228, y: 508, callout: "right" },
  "u-comp": { type: "Utility / compressed air", sprite: "blue", label: "COMP-01", x: 500, y: 508, callout: "right" },
  "u-aux": { type: "Utility / services", sprite: "blue", label: "AUX-01", x: 228, y: 248, callout: "right" },
};

/** Where a new node lands when nothing has placed it yet. */
export const DEFAULT_SLOT = { x: 280, y: 180 };

function statusFor(id: string, tier: Tier, a: Assessment): UnitStatus {
  if (tier === "T3" || tier === "T4") return "Unmeasured";
  if (a.macc.some((m) => m.nodeId === id)) return "Warning";
  return "Running";
}

/** Compressed-air train from Figma 20134:1503 — decoration, not on the bill. */
function airTrain(a: Assessment, layout: Layout): PlantUnit[] {
  const loc = `${a.facility.district} foundry`;
  const base = {
    kwh: 0,
    kwhDisplay: "unmeasured",
    share: "—",
    tier: "T4" as const,
    status: "Unmeasured" as const,
    callout: "none" as const,
    measures: [] as PlantUnit["measures"],
    location: loc,
    engine: false,
  };
  const train: PlantUnit[] = [
    { ...base, id: "u-cool", label: "COOL-01", name: "Aftercooler", type: "Utility / compressed air", sprite: "cooler", x: 60, y: 110 },
    { ...base, id: "u-dry", label: "DRY-01", name: "Refrigerated dryer", type: "Utility / compressed air", sprite: "dryer", x: 65, y: 290 },
    { ...base, id: "u-tank", label: "TANK-01", name: "Air receiver", type: "Utility / compressed air", sprite: "tank", x: 65, y: 484 },
  ];
  return train.map((u) => overlay(u, layout[u.id]));
}

function overlay(u: PlantUnit, e?: LayoutEntry): PlantUnit {
  if (!e) return u;
  return {
    ...u,
    x: e.x, y: e.y,
    label: e.label ?? u.label,
    sprite: e.sprite ?? u.sprite,
    callout: e.callout ?? u.callout,
    location: e.location ?? u.location,
    type: e.typeLabel ?? u.type,
  };
}

/**
 * Every unit on the plant: the engine's billed nodes plus the decorative air
 * train, each with its layout applied. Pure; defaults read the stores.
 */
export function unitsFromAssessment(a: Assessment = current(), layout: Layout = layoutStore.get()): PlantUnit[] {
  const billed = a.closure.perAsset.map((x, i) => {
    const meta = TYPES[x.nodeId] ?? {
      type: "Process unit",
      sprite: "beige" as const,
      label: x.nodeId.replace(/^u-/, "").toUpperCase(),
      x: DEFAULT_SLOT.x,
      y: DEFAULT_SLOT.y + (i % 4) * 80,
      callout: "right" as const,
    };
    const unit: PlantUnit = {
      id: x.nodeId,
      label: meta.label,
      name: x.name,
      type: meta.type,
      location: `${a.facility.district} foundry`,
      kwh: x.kwh,
      kwhDisplay: `${fmtInt(x.kwh)} kWh`,
      share: fmtPct(x.kwh / a.closure.attributableKwh),
      tier: x.tier,
      status: statusFor(x.nodeId, x.tier, a),
      sprite: meta.sprite,
      callout: meta.callout,
      x: meta.x,
      y: meta.y,
      measures: a.macc
        .filter((m) => m.nodeId === x.nodeId)
        .map((m) => ({ key: m.key, label: m.label, detail: m.relation, family: m.family })),
      engine: true,
    };
    return overlay(unit, layout[x.nodeId]);
  });
  let defaults = [...billed, ...airTrain(a, layout)];
  if (layout["_custom"]) {
     defaults = defaults.filter((u) => layout[u.id]);
  }
  const processed = new Set(defaults.map(u => u.id));
  const VALID_SPRITES = new Set(["beige", "blue", "cooler", "dryer", "tank"]);
  const custom = Object.entries(layout)
    .filter(([id]) => id !== "_custom" && !processed.has(id))
    .map(([id, meta]) => ({
      id,
      label: meta.label || id,
      name: meta.label || id,
      type: meta.typeLabel || "Custom unit",
      location: a.facility.district + " foundry",
      kwh: 0,
      kwhDisplay: "unmeasured",
      share: "—",
      tier: "T4" as Tier,
      status: "Unmeasured" as const,
      sprite: VALID_SPRITES.has(meta.sprite as string) ? (meta.sprite as UnitSprite) : "beige",
      callout: (meta.callout as CalloutSide) || "none",
      measures: [],
      x: Number(meta.x) || 100,
      y: Number(meta.y) || 100,
      engine: false
    }));

  return [...defaults, ...custom];
}

/** Default loop matching Figma 20134:2503 (entrance at lower right). */
export const INIT_PIPES: Pipe[] = [
  {
    id: "loop",
    points: [
      { x: 500, y: 640 },
      { x: 90, y: 640 },
      { x: 90, y: 56 },
      { x: 500, y: 56 },
      { x: 500, y: 640 },
    ],
    length: 1768,
    connectedTo: ["entrance"],
  },
  {
    id: "inner",
    points: [
      { x: 228, y: 56 },
      { x: 228, y: 640 },
    ],
    length: 584,
  },
];

/**
 * What the device form offers. `nodeClass` is the engine's vocabulary
 * (schema.NodeClass); the rest is presentation.
 */
export const KIND_LIBRARY = [
  { kind: "furnace", nodeClass: "furnace", name: "Process furnace", type: "Process / thermal", sprite: "beige" as const },
  { kind: "holding", nodeClass: "holding_furnace", name: "Holding furnace", type: "Process / holding", sprite: "beige" as const },
  { kind: "compressor", nodeClass: "compressor", name: "Air compressor", type: "Utility / compressed air", sprite: "blue" as const },
  { kind: "chiller", nodeClass: "chiller", name: "Chiller", type: "Utility / process cooling", sprite: "blue" as const },
  { kind: "dryer", nodeClass: "dryer", name: "Refrigerated dryer", type: "Utility / compressed air", sprite: "dryer" as const },
  { kind: "pump", nodeClass: "pump", name: "Circulating pump", type: "Utility / pumping", sprite: "blue" as const },
  { kind: "motor", nodeClass: "motor", name: "Motor drive", type: "Utility / drives", sprite: "blue" as const },
  { kind: "boiler", nodeClass: "boiler", name: "Boiler", type: "Process / steam", sprite: "beige" as const },
  { kind: "auxiliary", nodeClass: "auxiliary", name: "Lighting and auxiliaries", type: "Utility / services", sprite: "blue" as const },
] as const;

export type Kind = (typeof KIND_LIBRARY)[number]["kind"];
