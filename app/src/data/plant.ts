/**
 * Plant-flow units. Positions follow the Figma compressor-grid layout
 * (20134:1503); identity and figures come from the engine, not the kit.
 */
import { assessment, fmtInt, fmtPct, type Tier } from "./assessment";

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

const TYPES: Record<string, {
  type: string; sprite: UnitSprite; label: string;
  x: number; y: number; callout: CalloutSide;
}> = {
  "u-melt": { type: "Process / melting", sprite: "beige", label: "MELT-01", x: 500, y: 128, callout: "right" },
  "u-hold": { type: "Process / holding", sprite: "beige", label: "HOLD-01", x: 228, y: 508, callout: "right" },
  "u-comp": { type: "Utility / compressed air", sprite: "blue", label: "COMP-01", x: 500, y: 508, callout: "right" },
  "u-aux": { type: "Utility / services", sprite: "blue", label: "AUX-01", x: 228, y: 248, callout: "right" },
};

function statusFor(id: string, tier: Tier): UnitStatus {
  if (tier === "T3" || tier === "T4") return "Unmeasured";
  if (assessment.macc.some((m) => m.nodeId === id)) return "Warning";
  return "Running";
}

/** Compressed-air train from Figma 20134:1503 — not on the bill as separate nodes. */
function airTrain(): PlantUnit[] {
  const loc = `${assessment.facility.district} foundry`;
  const base = {
    kwh: 0,
    kwhDisplay: "unmeasured",
    share: "—",
    tier: "T4" as const,
    status: "Unmeasured" as const,
    callout: "none" as const,
    measures: [] as PlantUnit["measures"],
    location: loc,
  };
  return [
    { ...base, id: "u-cool", label: "COOL-01", name: "Aftercooler", type: "Utility / compressed air", sprite: "cooler", x: 60, y: 110 },
    { ...base, id: "u-dry", label: "DRY-01", name: "Refrigerated dryer", type: "Utility / compressed air", sprite: "dryer", x: 65, y: 290 },
    { ...base, id: "u-tank", label: "TANK-01", name: "Air receiver", type: "Utility / compressed air", sprite: "tank", x: 65, y: 484 },
  ];
}

export function unitsFromAssessment(): PlantUnit[] {
  const billed = assessment.closure.perAsset.map((a) => {
    const meta = TYPES[a.nodeId] ?? {
      type: "Process unit",
      sprite: "beige" as const,
      label: a.nodeId.toUpperCase(),
      x: 220,
      y: 280,
      callout: "right" as const,
    };
    return {
      id: a.nodeId,
      label: meta.label,
      name: a.name,
      type: meta.type,
      location: `${assessment.facility.district} foundry`,
      kwh: a.kwh,
      kwhDisplay: `${fmtInt(a.kwh)} kWh`,
      share: fmtPct(a.kwh / assessment.closure.attributableKwh),
      tier: a.tier,
      status: statusFor(a.nodeId, a.tier),
      sprite: meta.sprite,
      callout: meta.callout,
      x: meta.x,
      y: meta.y,
      measures: assessment.macc
        .filter((m) => m.nodeId === a.nodeId)
        .map((m) => ({ key: m.key, label: m.label, detail: m.relation, family: m.family })),
    };
  });
  return [...billed, ...airTrain()];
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

export const KIND_LIBRARY = [
  { kind: "furnace", name: "Process furnace", type: "Process / thermal", sprite: "beige" as const },
  { kind: "compressor", name: "Air compressor", type: "Utility / compressed air", sprite: "blue" as const },
  { kind: "aftercooler", name: "Aftercooler", type: "Utility / compressed air", sprite: "cooler" as const },
  { kind: "dryer", name: "Refrigerated dryer", type: "Utility / compressed air", sprite: "dryer" as const },
  { kind: "receiver", name: "Air receiver", type: "Utility / compressed air", sprite: "tank" as const },
  { kind: "chiller", name: "Chiller", type: "Utility / process cooling", sprite: "blue" as const },
  { kind: "pump", name: "Circulating pump", type: "Utility / pumping", sprite: "blue" as const },
] as const;
