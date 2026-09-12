import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Status pill. The kit's Running / Warning / Offline become the vocabulary the
 * report defines: a unit is fine, leaking, or not measured at all.
 */
export type PillTone = "ok" | "leaking" | "unmeasured" | "critical" | "info";

const TONES: Record<PillTone, string> = {
  ok: "bg-success-50 text-success-700 ring-success-200",
  leaking: "bg-warning-50 text-warning-700 ring-warning-200",
  unmeasured: "bg-neutral-100 text-neutral-700 ring-neutral-300",
  critical: "bg-danger-50 text-danger-700 ring-danger-200",
  info: "bg-info-50 text-info-700 ring-info-200",
};

const DOTS: Record<PillTone, string> = {
  ok: "bg-success",
  leaking: "bg-warning",
  unmeasured: "bg-neutral-500",
  critical: "bg-danger",
  info: "bg-info",
};

export function Pill({
  tone = "ok", dot = true, className, children, ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: PillTone; dot?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1",
        "text-xs font-medium ring-1 ring-inset", TONES[tone], className,
      )}
      {...props}
    >
      {dot && <span className={cn("size-1.5 rounded-pill", DOTS[tone])} />}
      {children}
    </span>
  );
}

/**
 * Provenance badge. Sits beside the number it describes, never in a footnote.
 * The unmeasured tier is shown as an unfilled slot rather than hidden.
 */
export type Tier = "T1" | "T2" | "T3" | "T4";

const TIER_LABEL: Record<Tier, string> = {
  T1: "documented ±5%",
  T2: "derived ±15%",
  T3: "assumed",
  T4: "not connected",
};

const TIER_TONE: Record<Tier, string> = {
  T1: "bg-success-50 text-success-700 ring-success-200",
  T2: "bg-brand-50 text-brand-600 ring-brand-200",
  T3: "bg-warning-50 text-warning-700 ring-warning-200",
  T4: "bg-transparent text-neutral-600 ring-neutral-300 border-dashed",
};

export function TierBadge({ tier, className }: { tier: Tier; className?: string }) {
  return (
    <span
      title={TIER_LABEL[tier]}
      className={cn(
        "inline-flex items-center rounded-pill px-1.5 py-0.5",
        "font-body text-[11px] font-semibold uppercase tracking-wide",
        "ring-1 ring-inset", TIER_TONE[tier], className,
      )}
    >
      {tier}
    </span>
  );
}
