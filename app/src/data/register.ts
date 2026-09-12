/**
 * Asset-register events. There is no live compressor log in the engine.
 * Rows are the ranked findings, MACC measures, and unmeasured nodes —
 * the same facts the rest of the product already shows.
 */
import { assessment, fmtInr, fmtInt } from "./assessment";
import { liveUnits } from "./roster";

export type EventKind = "Finding" | "Measure" | "Closure" | "Unmeasured" | "Bundle";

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

export function registerEvents(): RegisterEvent[] {
  const units = liveUnits();
  const label = (id: string) =>
    units.find((u) => u.id === id)?.label ?? (id === "in-ingot" ? "INGOT" : "FAC-001");

  const fromLosses: RegisterEvent[] = assessment.losses.map((l) => ({
    id: l.id,
    time: l.class,
    unitId: l.nodeId ?? "fac-001",
    unitLabel: label(l.nodeId ?? "fac-001"),
    kind: l.class === "L4" ? "Closure" : "Finding",
    event: l.title,
    description: l.detail,
    severity: l.class === "L1" ? "Critical" : l.class === "L2" ? "Warning" : "Reminder",
  }));

  const fromMacc: RegisterEvent[] = assessment.macc.map((m) => ({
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

  const fromBundle: RegisterEvent[] = assessment.bundle.warnings.map((w, i) => ({
    id: `warn-${i}`,
    time: "bundle",
    unitId: "fac-001",
    unitLabel: "FAC-001",
    kind: "Bundle",
    event: "Bundle qualification",
    description: w,
    severity: "Warning",
  }));

  return [...fromLosses, ...fromMacc, ...fromTrain, ...fromBundle];
}

export function eventsForUnit(unitId: string) {
  return registerEvents().filter(
    (e) => e.unitId === unitId || e.unitId === "fac-001" || e.unitId === "in-ingot",
  );
}
