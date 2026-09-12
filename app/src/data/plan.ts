/**
 * Action-plan board shapes and date helpers. The board itself lives on the
 * server (app/src/api/plan.ts): seeded there from the latest assessment the
 * first time it is asked for, then owned by whoever moves the cards.
 */
export type PlanColumn = "critical" | "overdue" | "progress";

export interface PlanTask {
  id: string;
  title: string;
  deviceId: string;
  /** Derived on the server from the layout label; ignored on write. */
  deviceLabel?: string;
  body: string;
  column: PlanColumn;
  due: string;
  assigneeId: string;
  source: "macc" | "loss" | "user";
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function fmtDue(iso: string) {
  if (iso === today()) return "Today";
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
