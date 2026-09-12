/**
 * Derives real-time app notifications from the live assessment and the
 * user's notification preferences (Settings → Notification tab).
 *
 * Five categories, matching the five toggles in Settings:
 *   closureGap  — material energy-balance gap detected
 *   secGap      — SEC exceeds the cluster benchmark
 *   measureDue  — action-plan tasks overdue or marked critical
 *   unmeasured  — engine nodes the register hasn't measured
 *   scheme      — GEDA / SIDBI subsidy eligibility
 *
 * Rules:
 *   - If `notify.muted` is true → count is 0, dropdown is empty.
 *   - Each category is only active when its toggle is true AND the condition fires.
 *   - No number is originated here — every value comes from the assessment.
 */
import { useMemo } from "react";

import { useAssessment } from "@/api/assessment";
import { usePlan } from "@/api/plan";
import { useNotify } from "@/api/workspace";
import { useRoster } from "@/data/roster";

import type { Assessment } from "./assessment";
import { fmtInt, fmtInr, fmtPct } from "./assessment";
import type { PlanTask } from "./plan";
import { today } from "./plan";
import type { PlantUnit } from "./plant";
import type { NotifyPrefs } from "./workspace";

export type NotifSeverity = "critical" | "warning" | "info";
export type NotifCategory = "closureGap" | "secGap" | "measureDue" | "unmeasured" | "scheme";

export interface AppNotification {
  id: string;
  category: NotifCategory;
  severity: NotifSeverity;
  title: string;
  detail: string;
  /** React Router path to navigate on click */
  href: string;
}

/** Severity → dot colour class (Tailwind bg-*). */
export const SEVERITY_DOT: Record<NotifSeverity, string> = {
  critical: "bg-danger",
  warning:  "bg-warning",
  info:     "bg-brand-600",
};

/** Severity → text colour class (Tailwind text-*). */
export const SEVERITY_TEXT: Record<NotifSeverity, string> = {
  critical: "text-danger",
  warning:  "text-[#D97706]",
  info:     "text-brand-600",
};

/**
 * Derive live notifications from current state. Pure function — no hooks.
 * Called by the hook below and by tests.
 */
export function deriveNotifications(
  a: Assessment,
  plan: PlanTask[] | null,
  roster: PlantUnit[],
  notify: NotifyPrefs,
): AppNotification[] {
  if (notify.muted) return [];

  const items: AppNotification[] = [];

  // ── closureGap ─────────────────────────────────────────────────────────
  if (notify.alerts.closureGap && a.closure.isMaterial) {
    items.push({
      id: "closure-gap",
      category: "closureGap",
      severity: "critical",
      title: "Material closure gap detected",
      detail: `${fmtPct(a.closure.rho)} gap · ${fmtInt(a.closure.gapKwh)} kWh · ${fmtInr(a.closure.gapCostInr)}/yr`,
      href: "/dashboard",
    });
  }

  // ── secGap ─────────────────────────────────────────────────────────────
  if (notify.alerts.secGap && a.sec.exceedsBenchmark) {
    const bench = a.sec.benchmark ?? 0;
    items.push({
      id: "sec-gap",
      category: "secGap",
      severity: "warning",
      title: "SEC above cluster benchmark",
      detail: `${fmtInt(a.sec.value)} vs ${fmtInt(bench)} ${a.sec.unit} · ${fmtInt(a.sec.recoverableKwh)} kWh recoverable`,
      href: "/trend",
    });
  }

  // ── measureDue ─────────────────────────────────────────────────────────
  if (notify.alerts.measureDue && plan) {
    const todayStr = today();
    const overdueTasks = plan.filter((t) => t.due < todayStr && t.column === "progress");
    const criticalTasks = plan.filter((t) => t.column === "critical");
    const count = overdueTasks.length + criticalTasks.length;
    if (count > 0) {
      items.push({
        id: "measure-due",
        category: "measureDue",
        severity: overdueTasks.length > 0 ? "critical" : "warning",
        title: `${count} action-plan measure${count === 1 ? "" : "s"} need attention`,
        detail: [
          overdueTasks.length ? `${overdueTasks.length} overdue` : "",
          criticalTasks.length ? `${criticalTasks.length} critical today` : "",
        ]
          .filter(Boolean)
          .join(" · "),
        href: "/action-plan",
      });
    }
  }

  // ── unmeasured ─────────────────────────────────────────────────────────
  if (notify.alerts.unmeasured) {
    const unmeasuredUnits = roster.filter((u) => u.status === "Unmeasured");
    if (unmeasuredUnits.length > 0) {
      const names = unmeasuredUnits.slice(0, 3).map((u) => u.label).join(", ");
      const more = unmeasuredUnits.length > 3 ? ` +${unmeasuredUnits.length - 3} more` : "";
      items.push({
        id: "unmeasured",
        category: "unmeasured",
        severity: "warning",
        title: `${unmeasuredUnits.length} asset${unmeasuredUnits.length === 1 ? "" : "s"} unmeasured`,
        detail: names + more,
        href: "/asset-register",
      });
    }
  }

  // ── scheme ─────────────────────────────────────────────────────────────
  if (notify.alerts.scheme && a.bundle.eligible.length > 0) {
    const top = a.bundle.eligible[0];
    items.push({
      id: "scheme",
      category: "scheme",
      severity: "info",
      title: `${top.name} — subsidy eligible`,
      detail: `${fmtInr(top.support)} support available · ${top.authority}`,
      href: "/advisor?topic=optimize",
    });
  }

  return items;
}

/**
 * React hook — subscribes to assessment, plan, roster and notify prefs
 * and re-computes when any of them change.
 */
export function useNotifications(): AppNotification[] {
  const a = useAssessment();
  const plan = usePlan();
  const roster = useRoster();
  const notify = useNotify();

  return useMemo(
    () => deriveNotifications(a, plan, roster, notify),
    [a, plan, roster, notify],
  );
}
