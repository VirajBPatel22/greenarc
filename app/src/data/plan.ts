/**
 * Action-plan board. Seeded from the MACC and ranked losses. Column
 * placement and user-added tasks live in localStorage — they are not
 * engine output.
 */
import { assessment, fmtInr, fmtInt } from "./assessment";
import { unitsFromAssessment } from "./plant";
import { DEFAULT_EMPLOYEES, loadEmployees } from "./workspace";

export type PlanColumn = "critical" | "overdue" | "progress";

export interface PlanTask {
  id: string;
  title: string;
  deviceId: string;
  deviceLabel: string;
  body: string;
  column: PlanColumn;
  due: string;
  assigneeId: string;
  source: "macc" | "loss" | "user";
}

const KEY = "greenarc.action-plan";

function labelOf(nodeId: string) {
  if (nodeId === "in-ingot") return "INGOT";
  return unitsFromAssessment().find((u) => u.id === nodeId)?.label ?? "FAC-001";
}

function seed(): PlanTask[] {
  const people = loadEmployees();
  const a = people[0]?.id ?? DEFAULT_EMPLOYEES[0].id;
  const b = people[2]?.id ?? DEFAULT_EMPLOYEES[2].id;

  const fromLosses: PlanTask[] = assessment.losses.map((l) => ({
    id: l.id,
    title: l.title,
    deviceId: l.nodeId ?? "fac-001",
    deviceLabel: labelOf(l.nodeId ?? "fac-001"),
    body: l.detail,
    column: l.class === "L1" ? "critical" : "overdue",
    due: l.class === "L1" ? today() : shift(-14),
    assigneeId: a,
    source: "loss",
  }));

  const fromMacc: PlanTask[] = assessment.macc.map((m) => ({
    id: `macc-${m.key}`,
    title: m.label,
    deviceId: m.nodeId,
    deviceLabel: labelOf(m.nodeId),
    body: `${m.relation}. Capex ${fmtInr(m.capex)}, ${fmtInr(m.annualSaving)} / yr, ${fmtInt(m.energyKwh)} kWh.`,
    column: m.family === "material" ? "critical" : m.paybackMonths < 12 ? "overdue" : "progress",
    due: m.family === "material" ? today() : m.paybackMonths < 12 ? shift(7) : shift(21),
    assigneeId: m.nodeId === "u-comp" ? b : a,
    source: "macc",
  }));

  return [...fromLosses, ...fromMacc];
}

export function loadPlan(): PlanTask[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw) as PlanTask[];
    return Array.isArray(parsed) && parsed.length ? parsed : seed();
  } catch {
    return seed();
  }
}

export function savePlan(rows: PlanTask[]) {
  localStorage.setItem(KEY, JSON.stringify(rows));
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

function shift(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function fmtDue(iso: string) {
  if (iso === today()) return "Today";
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
