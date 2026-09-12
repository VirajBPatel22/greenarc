/**
 * Period views for Trend and Reports.
 *
 * The engine emits one assessment per facility state, not telemetry. The
 * series a chart draws is the **snapshot history** — one point per
 * assessment, in the order they happened, with the trigger that caused each
 * one. Whiskers are the provenance band for the point's tier. A replayed
 * point is drawn as one. Nothing here holds a figure flat across a window
 * any more.
 */
import { historyStore, pointTier, type Snapshot } from "@/api/history";

import { current, fmtInr, fmtInt, fmtPct, fmtT, type Assessment, type Tier } from "./assessment";
import { unitsFromAssessment, type PlantUnit, type UnitStatus } from "./plant";

export type MetricId = "demand" | "share" | "sec" | "emissions" | "saving";

export interface MetricDef {
  id: MetricId;
  label: string;
  unit: string;
  color: string;
  /** Whether the snapshot summary carries this metric per unit, or only for the facility. */
  perUnit: boolean;
}

export const METRICS: MetricDef[] = [
  { id: "demand", label: "Demand", unit: "kWh", color: "#2B6BE2", perUnit: true },
  { id: "share", label: "Share", unit: "%", color: "#F5A623", perUnit: true },
  { id: "sec", label: "SEC", unit: "kWh/t", color: "#146E3C", perUnit: false },
  { id: "emissions", label: "Emissions", unit: "tCO₂e", color: "#E11D48", perUnit: false },
  { id: "saving", label: "₹ at stake", unit: "₹", color: "#7C3AED", perUnit: false },
];

export interface TrendUnit {
  id: string;
  label: string;
  name: string;
  status: UnitStatus;
  tier: PlantUnit["tier"];
  plant?: PlantUnit;
}

export function facilityId(a: Assessment = current()) {
  return a.facility.id;
}

export function trendUnits(a: Assessment = current()): TrendUnit[] {
  const plant = unitsFromAssessment(a);
  return [
    {
      id: a.facility.id,
      label: a.facility.id.toUpperCase(),
      name: a.facility.name,
      status: "Warning",
      tier: a.closure.tier,
    },
    ...plant.map((u) => ({
      id: u.id,
      label: u.label,
      name: u.name,
      status: u.status,
      tier: u.tier,
      plant: u,
    })),
  ];
}

export function metricOf(id: MetricId) {
  return METRICS.find((m) => m.id === id)!;
}

function elecT(a: Assessment) {
  return a.emissions.lines.find((l) => l.source.toLowerCase().includes("electricity"))?.t ?? 0;
}

export function demandKwh(id: string, a: Assessment = current()): number {
  if (id === a.facility.id) return a.closure.attributableKwh;
  return unitsFromAssessment(a).find((u) => u.id === id)?.kwh ?? 0;
}

/** The metric's value in the latest assessment. */
export function metricValue(unitId: string, metric: MetricId, a: Assessment = current()): number {
  const kwh = demandKwh(unitId, a);
  const { attributableKwh, billedKwh } = a.closure;
  const nodeMeasures = a.macc.filter((m) => m.nodeId === unitId);
  const isFacility = unitId === a.facility.id;
  switch (metric) {
    case "demand":
      return kwh;
    case "share":
      if (isFacility) return (attributableKwh / billedKwh) * 100;
      if (!kwh) return 0;
      return (kwh / attributableKwh) * 100;
    case "sec":
      return a.sec.value;
    case "emissions":
      if (isFacility) return a.emissions.baselineT;
      return elecT(a) * (kwh / billedKwh);
    case "saving":
      if (isFacility) return a.bundle.annualSaving;
      return nodeMeasures.reduce((s, m) => s + m.annualSaving, 0);
  }
}

export function benchmarkValue(metric: MetricId, a: Assessment = current()): number | null {
  switch (metric) {
    case "sec":
      return a.sec.benchmark;
    case "share":
      return 100;
    case "demand":
      return a.closure.billedKwh;
    default:
      return null;
  }
}

export function bandFor(tier: Tier): number {
  if (tier === "T4") return 0.02;
  if (tier === "T1") return 0.05;
  if (tier === "T2") return 0.15;
  return 0.25;
}

export function provenanceBand(unitId: string, a: Assessment = current()): number {
  const tier = unitId === a.facility.id
    ? a.closure.tier
    : unitsFromAssessment(a).find((u) => u.id === unitId)?.tier;
  return tier ? bandFor(tier) : 0;
}

export function formatMetric(metric: MetricId, n: number): string {
  switch (metric) {
    case "demand":
      return fmtInt(n);
    case "share":
      return n.toFixed(1);
    case "sec":
      return fmtInt(n);
    case "emissions":
      return fmtT(n);
    case "saving":
      return fmtInr(n);
  }
}

/** How many most-recent snapshots a range shows. */
export const RANGES: Record<"1W" | "1M" | "6M" | "1Y", number> = {
  "1W": 7,
  "1M": 30,
  "6M": 120,
  "1Y": 500,
};
export type RangeKey = keyof typeof RANGES;

export function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function fmtDate(d: Date) {
  return `${d.getDate()} ${d.toLocaleString("en-GB", { month: "short" })} ${d.getFullYear()}`;
}

export function fmtDateShort(d: Date) {
  return `${String(d.getDate()).padStart(2, "0")} ${d.toLocaleString("en-GB", { month: "short" })} ${String(d.getFullYear()).slice(2)}`;
}

export function fmtStamp(iso: string) {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")} ${d.toLocaleString("en-GB", { month: "short" })} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export interface Point {
  label: string;
  date: string;
  value: number;
  prior: number;
  high: number;
  low: number;
  err: number;
  trigger: Snapshot["trigger"];
  triggerRef: string | null;
  tier: Tier;
}

/** The metric read off one snapshot's summary, or null when the summary does not carry it for that unit. */
export function snapshotValue(s: Snapshot, unitId: string, metric: MetricId, a: Assessment): number | null {
  const isFacility = unitId === a.facility.id;
  const asset = s.perAsset.find((p) => p.nodeId === unitId);
  switch (metric) {
    case "demand":
      return isFacility ? s.attributableKwh : asset ? asset.kwh : null;
    case "share":
      if (isFacility) return s.billedKwh ? (s.attributableKwh / s.billedKwh) * 100 : null;
      return asset && s.attributableKwh ? (asset.kwh / s.attributableKwh) * 100 : null;
    case "sec":
      return s.secValue;
    case "emissions":
      return isFacility ? s.baselineT : null;
    case "saving":
      return isFacility ? s.annualSaving : null;
  }
}

/**
 * One point per snapshot, oldest first, for the most recent `limit`. `prior`
 * is the benchmark where one exists. Returns [] when the history does not
 * carry this metric for this unit — the screen says so rather than holding a
 * number flat.
 */
export function historySeries(
  unitId: string,
  metric: MetricId,
  limit: number,
  history: Snapshot[] = historyStore.get(),
  a: Assessment = current(),
): Point[] {
  const prior = benchmarkValue(metric, a);
  const recent = history.slice(-limit);
  const out: Point[] = [];
  for (const s of recent) {
    const value = snapshotValue(s, unitId, metric, a);
    if (value === null) continue;
    const tier = pointTier(s);
    const band = bandFor(tier);
    out.push({
      label: fmtStamp(s.createdAt),
      date: s.createdAt,
      value,
      prior: prior ?? value,
      high: value * (1 + band),
      low: value * (1 - band),
      err: value * band,
      trigger: s.trigger,
      triggerRef: s.triggerRef,
      tier,
    });
  }
  return out;
}

export function compareSeries(
  unitA: string,
  unitB: string,
  metric: MetricId,
  limit: number,
  history: Snapshot[] = historyStore.get(),
  a: Assessment = current(),
) {
  const sa = historySeries(unitA, metric, limit, history, a);
  const sb = historySeries(unitB, metric, limit, history, a);
  const byDate = new Map<string, { label: string; date: string; [k: string]: number | string }>();
  for (const p of sa) byDate.set(p.date, { label: p.label, date: p.date, [unitA]: p.value });
  for (const p of sb) {
    const row = byDate.get(p.date) ?? { label: p.label, date: p.date };
    row[unitB] = p.value;
    byDate.set(p.date, row);
  }
  return [...byDate.values()].sort((x, y) => x.date.localeCompare(y.date));
}

export function statusTone(status: UnitStatus) {
  if (status === "Running") return "ok" as const;
  if (status === "Warning") return "leaking" as const;
  return "unmeasured" as const;
}

export function unitRow(u: TrendUnit, a: Assessment = current()) {
  const measures = a.macc.filter((m) => m.nodeId === u.id);
  const recoverable = measures.reduce((s, m) => s + m.energyKwh, 0);
  return {
    id: u.id,
    label: u.label,
    name: u.name,
    status: u.status,
    demand: metricValue(u.id, "demand", a),
    share: metricValue(u.id, "share", a),
    sec: metricValue(u.id, "sec", a),
    emissions: metricValue(u.id, "emissions", a),
    saving: metricValue(u.id, "saving", a),
    recoverable,
    ofBill: u.id === a.facility.id
      ? fmtPct(a.closure.attributableKwh / a.closure.billedKwh)
      : u.plant
        ? u.plant.share
        : "—",
  };
}

/** What a chart should say when the history cannot draw the asked-for series. */
export function seriesNote(points: number, metric: MetricId, unitId: string, a: Assessment = current()): string | null {
  if (points >= 2) return null;
  const def = metricOf(metric);
  if (!def.perUnit && unitId !== a.facility.id) {
    return `${def.label} is a facility figure; the history carries it for ${a.facility.id.toUpperCase()}, not per unit.`;
  }
  if (points === 1) return "One assessment so far. Edit a nameplate or add a bill to add a point.";
  return "No history yet — the first assessment appears when the backend is reachable.";
}
