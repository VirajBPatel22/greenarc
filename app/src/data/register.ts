/**
 * Asset-register events. There is no live compressor log in the engine.
 * Rows are the ranked findings, MACC measures, unmeasured nodes, the
 * bundle's qualifications, and — now that there is a history — every
 * recompute, with what triggered it.
 */
import { historyStore, type Snapshot } from "@/api/history";

import { current, fmtInr, fmtInt, fmtPct, type Assessment } from "./assessment";
import { liveUnits } from "./roster";

export type EventKind = "Finding" | "Measure" | "Closure" | "Unmeasured" | "Bundle" | "Assessment";

export interface RegisterEvent {
  id: string;
  time: string;
  unitId: string;
  unitLabel: string;
  kind: EventKind;
  event: string;
  description: string;
  severity: "Critical" | "Warning" | "Reminder";
}

const TRIGGER_TEXT: Record<Snapshot["trigger"], string> = {
  seed: "Seeded from the worked example",
  node: "Nameplate changed",
  billing: "Billing period changed",
  stream: "Stream changed",
  facility: "Facility fields changed",
  replay: "Replay — an illustrative monthly period was appended",
  manual: "Recomputed on request",
};

export function registerEvents(
  a: Assessment = current(),
  history: Snapshot[] = historyStore.get(),
): RegisterEvent[] {
  const units = liveUnits(a);
  const fid = a.facility.id;
  const label = (id: string) =>
    units.find((u) => u.id === id)?.label ?? (id === "in-ingot" ? "INGOT" : fid.toUpperCase());

  const fromLosses: RegisterEvent[] = a.losses.map((l) => ({
    id: l.id,
    time: l.class,
    unitId: l.nodeId ?? fid,
    unitLabel: label(l.nodeId ?? fid),
    kind: l.class === "L4" ? "Closure" : "Finding",
    event: l.title,
    description: l.detail,
    severity: l.class === "L1" ? "Critical" : l.class === "L2" ? "Warning" : "Reminder",
  }));

  const fromMacc: RegisterEvent[] = a.macc.map((m) => ({
    id: `macc-${m.key}`,
    time: m.tier,
    unitId: m.nodeId,
    unitLabel: label(m.nodeId),
    kind: "Measure",
    event: m.label,
    description: `${m.relation}. ${fmtInr(m.annualSaving)} / yr · ${fmtInt(m.energyKwh)} kWh · ${m.paybackMonths.toFixed(1)} mo.`,
    severity: m.paysForItself ? "Reminder" : "Warning",
  }));

  const fromTrain: RegisterEvent[] = units
    .filter((u) => u.status === "Unmeasured")
    .map((u) => ({
      id: `unmeas-${u.id}`,
      time: u.tier,
      unitId: u.id,
      unitLabel: u.label,
      kind: "Unmeasured" as const,
      event: `${u.name} is not on the bill`,
      description: "T4 — not connected. No kWh is invented for this node.",
      severity: "Reminder" as const,
    }));

  const fromBundle: RegisterEvent[] = a.bundle.warnings.map((w, i) => ({
    id: `warn-${i}`,
    time: "bundle",
    unitId: fid,
    unitLabel: fid.toUpperCase(),
    kind: "Bundle",
    event: "Bundle qualification",
    description: w,
    severity: "Warning",
  }));

  const fromHistory: RegisterEvent[] = [...history].reverse().map((s) => ({
    id: `snap-${s.id}`,
    time: s.createdAt.slice(0, 16).replace("T", " "),
    unitId: s.triggerRef && units.some((u) => u.id === s.triggerRef) ? s.triggerRef : fid,
    unitLabel: s.triggerRef && units.some((u) => u.id === s.triggerRef) ? label(s.triggerRef) : fid.toUpperCase(),
    kind: "Assessment" as const,
    event: TRIGGER_TEXT[s.trigger] ?? s.trigger,
    description: `Closure gap ${fmtPct(s.closureRho)} · ${fmtInt(s.closureGapKwh)} kWh · SEC ${fmtInt(s.secValue)}`,
    severity: s.closureRho > 0.05 ? "Warning" : "Reminder",
  }));

  return [...fromHistory, ...fromLosses, ...fromMacc, ...fromTrain, ...fromBundle];
}

export function eventsForUnit(unitId: string, a: Assessment = current()) {
  const fid = a.facility.id;
  return registerEvents(a).filter(
    (e) => e.unitId === unitId || e.unitId === fid || e.unitId === "in-ingot",
  );
}
