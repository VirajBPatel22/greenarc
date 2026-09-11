import { cn } from "@/lib/utils";
import { TierBadge, type Tier } from "./pill";

/**
 * A headline figure.
 *
 * Only three units may appear here: tonnes of CO2 equivalent, rupees, or a
 * percentage against benchmark. Bar, degrees and cubic metres per hour are
 * instrument readings, not decisions, and belong further down the page.
 */
export function Stat({
  label, value, unit, tier, hint, tone = "default", icon: Icon, className,
}: {
  label: string;
  value: string;
  unit?: string;
  tier?: Tier;
  hint?: string;
  tone?: "default" | "good" | "warn" | "bad";
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  className?: string;
}) {
  const toneClass = {
    default: "text-neutral-1000",
    good: "text-success-700",
    warn: "text-warning-700",
    bad: "text-danger-700",
  }[tone];

  const iconWrap = {
    default: "bg-brand-50 text-brand-600",
    good: "bg-success-50 text-success-700",
    warn: "bg-warning-50 text-warning-700",
    bad: "bg-danger-50 text-danger-700",
  }[tone];

  return (
    <div className={cn("rounded-card border border-neutral-300 bg-white p-5 shadow-xs", className)}>
      <div className="flex items-start gap-3">
        {Icon && (
          <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", iconWrap)}>
            <Icon className="size-[18px]" strokeWidth={1.8} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-body text-sm font-medium text-neutral-700">{label}</p>
          {hint && <p className="font-body text-xs text-neutral-600">{hint}</p>}
        </div>
        {tier && <TierBadge tier={tier} />}
      </div>
      <p className="mt-3 flex items-baseline gap-1.5">
        <span className={cn("text-h3 font-bold tabular-nums tracking-tight", toneClass)}>
          {value}
        </span>
        {unit && <span className="font-body text-sm text-neutral-600">{unit}</span>}
      </p>
    </div>
  );
}
