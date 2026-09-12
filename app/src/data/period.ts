/**
 * Period views for Trend and Reports.
 *
 * The engine emits one annual assessment, not a time series. Charts hold the
 * published figure across the selected window so the Figma chrome (range,
 * compare, graphic toggles) can work without originating daily telemetry.
 * Whiskers are the provenance band for the unit's tier, not live OHLC.
 */
import { assessment, fmtInr, fmtInt, fmtPct, fmtT } from "./assessment";
import { unitsFromAssessment, type PlantUnit, type UnitStatus } from "./plant";

export const FACILITY_ID = "fac-001";

export type MetricId = "demand" | "share" | "sec" | "emissions" | "saving";

export interface MetricDef {
  id: MetricId;
  label: string;
  unit: string;
  color: string;
}

export const METRICS: MetricDef[] = [
  { id: "demand", label: "Demand", unit: "kWh", color: "#2B6BE2" },
  { id: "share", label: "Share", unit: "%", color: "#F5A623" },
  { id: "sec", label: "SEC", unit: "kWh/t", color: "#146E3C" },
  { id: "emissions", label: "Emissions", unit: "tCO₂e", color: "#E11D48" },
  { id: "saving", label: "₹ at stake", unit: "₹", color: "#7C3AED" },
];

const ELEC_T =
  assessment.emissions.lines.find((l) => l.source.toLowerCase().includes("electricity"))?.t ?? 0;

export interface TrendUnit {
  id: string;
  label: string;
  name: string;
  status: UnitStatus;
  tier: PlantUnit["tier"];
  plant?: PlantUnit;
}

export function trendUnits(): TrendUnit[] {
  const plant = unitsFromAssessment();
  return [
    {
      id: FACILITY_ID,
      label: "FAC-001",
      name: assessment.facility.name,
      status: "Warning",
      tier: assessment.closure.tier,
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

export function demandKwh(id: string): number {
  if (id === FACILITY_ID) return assessment.closure.attributableKwh;
  return unitsFromAssessment().find((u) => u.id === id)?.kwh ?? 0;
}

export function metricValue(unitId: string, metric: MetricId): number {
  const kwh = demandKwh(unitId);
  const { attributableKwh, billedKwh } = assessment.closure;
  const nodeMeasures = assessment.macc.filter((m) => m.nodeId === unitId);

  switch (metric) {
    case "demand":
      return kwh;
    case "share":
      if (unitId === FACILITY_ID) return (attributableKwh / billedKwh) * 100;
      if (!kwh) return 0;
      return (kwh / attributableKwh) * 100;
    case "sec":
      return assessment.sec.value;
    case "emissions":
      if (unitId === FACILITY_ID) return assessment.emissions.baselineT;
      return ELEC_T * (kwh / billedKwh);
    case "saving":
      if (unitId === FACILITY_ID) return assessment.bundle.annualSaving;
      return nodeMeasures.reduce((s, m) => s + m.annualSaving, 0);
  }
}

export function benchmarkValue(metric: MetricId): number | null {
  switch (metric) {
    case "sec":
      return assessment.sec.benchmark;
    case "share":
      return 100;
    case "demand":
      return assessment.closure.billedKwh;
    default:
      return null;
  }
}

export function provenanceBand(unitId: string): number {
  const tier =
    unitId === FACILITY_ID
      ? assessment.closure.tier
      : unitsFromAssessment().find((u) => u.id === unitId)?.tier;
  if (tier === "T1") return 0.05;
  if (tier === "T2") return 0.15;
  if (tier === "T3") return 0.25;
  return 0;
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

export const RANGES: Record<"1W" | "1M" | "6M" | "1Y", number> = {
  "1W": 7,
  "1M": 12,
  "6M": 12,
  "1Y": 12,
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

export interface Point {
  label: string;
  date: string;
  value: number;
  prior: number;
  high: number;
  low: number;
  err: number;
}

/** Hold the published figure across N ticks. `prior` is the cluster/benchmark series. */
export function seriesFor(
  unitId: string,
  metric: MetricId,
  start: Date,
  ticks: number,
): Point[] {
  const value = metricValue(unitId, metric);
  const prior = benchmarkValue(metric) ?? value;
  const band = provenanceBand(unitId);
  const step = ticks > 14 ? 30 : 1;

  return Array.from({ length: ticks }, (_, i) => {
    const date = addDays(start, i * step);
    const label =
      step === 1
        ? `${date.getDate()} ${date.toLocaleString("en-GB", { month: "short" })}`
        : date.toLocaleString("en-GB", { month: "short" });
    return {
      label,
      date: date.toISOString().slice(0, 10),
      value,
      prior,
      high: value * (1 + band),
      low: value * (1 - band),
      err: value * band,
    };
  });
}

export function compareSeries(
  a: string,
  b: string,
  metric: MetricId,
  start: Date,
  ticks: number,
) {
  const sa = seriesFor(a, metric, start, ticks);
  const sb = seriesFor(b, metric, start, ticks);
  return sa.map((d, i) => ({
    label: d.label,
    date: d.date,
    [a]: d.value,
    [b]: sb[i].value,
  }));
}

export function statusTone(status: UnitStatus) {
  if (status === "Running") return "ok" as const;
  if (status === "Warning") return "leaking" as const;
  return "unmeasured" as const;
}

export function unitRow(u: TrendUnit) {
  const measures = assessment.macc.filter((m) => m.nodeId === u.id);
  const recoverable = measures.reduce((s, m) => s + m.energyKwh, 0);
  return {
    id: u.id,
    label: u.label,
    name: u.name,
    status: u.status,
    demand: metricValue(u.id, "demand"),
    share: metricValue(u.id, "share"),
    sec: metricValue(u.id, "sec"),
    emissions: metricValue(u.id, "emissions"),
    saving: metricValue(u.id, "saving"),
    recoverable,
    ofBill: u.id === FACILITY_ID
      ? fmtPct(assessment.closure.attributableKwh / assessment.closure.billedKwh)
      : u.plant
        ? u.plant.share
        : "—",
  };
}

export const ASSESSMENT_NOTE =
  "Annual engine assessment held across the window. Whiskers are the provenance band, not live telemetry.";
