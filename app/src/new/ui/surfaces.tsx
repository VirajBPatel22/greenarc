import type { Icon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

import { Tier, cx, type TierName } from ".";

/** A bordered surface with an optional head and a right-hand action slot. */
export function Panel({
  title, sub, aside, flush, className, children,
}: {
  title?: string;
  sub?: string;
  aside?: ReactNode;
  /** Content runs to the edge — for a table that should touch the border. */
  flush?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cx("ga-panel", flush && "ga-panel--flush", className)}>
      {title && (
        <header className="ga-panel__head">
          <div className="ga-panel__titles">
            <h2 className="ga-panel__title">{title}</h2>
            {sub && <p className="ga-panel__sub">{sub}</p>}
          </div>
          {aside && <div className="ga-panel__aside">{aside}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

/**
 * A number, its unit and its provenance tier.
 *
 * The tier is beside the figure and not in a footnote, because it qualifies
 * this number. `docs`/`design.md`: a quantity with no tier is not shippable.
 */
export function Figure({
  value, unit, tier, size = "md",
}: { value: string; unit?: string; tier?: TierName; size?: "sm" | "md" | "lg" }) {
  return (
    <p className={cx("ga-figure", size !== "md" && `ga-figure--${size}`)}>
      <span className="ga-figure__n">{value}</span>
      {unit && <span className="ga-figure__u">{unit}</span>}
      {tier && <Tier tier={tier} className="ga-figure__t" />}
    </p>
  );
}

export function KpiRow({ children }: { children: ReactNode }) {
  return <div className="ga-kpis">{children}</div>;
}

/** One headline figure. Four at most, and only tCO₂e, ₹ or % vs benchmark. */
export function Kpi({
  icon: Ico, label, value, unit, tier, sub,
}: {
  icon: Icon;
  label: string;
  value: string;
  unit?: string;
  tier?: TierName;
  sub?: string;
}) {
  return (
    <article className="ga-kpi">
      <div className="ga-kpi__top">
        <span className="ga-kpi__icon"><Ico size={16} aria-hidden /></span>
        <p className="ga-kpi__label">{label}</p>
      </div>
      <div className="ga-kpi__body">
        <Figure value={value} unit={unit} tier={tier} />
        {sub && <p className="ga-kpi__sub">{sub}</p>}
      </div>
    </article>
  );
}

/**
 * Qualifications, rendered verbatim. The engine's `bundle.warnings` are real
 * limits on the result and concealing them would make the number a lie.
 */
export function Note({ icon: Ico, items }: { icon: Icon; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="ga-note" role="note">
      <Ico size={16} className="ga-note__icon" aria-hidden />
      {items.length === 1 ? <p style={{ margin: 0 }}>{items[0]}</p> : (
        <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>
      )}
    </div>
  );
}

export function Legend({
  rows,
}: { rows: Array<{ name: string; value: string; color: string }> }) {
  return (
    <div className="ga-legend">
      {rows.map((r) => (
        <div className="ga-legend__row" key={r.name}>
          <span className="ga-legend__key" style={{ background: r.color }} aria-hidden />
          <span className="ga-legend__name">{r.name}</span>
          <span className="ga-legend__val">{r.value}</span>
        </div>
      ))}
    </div>
  );
}
