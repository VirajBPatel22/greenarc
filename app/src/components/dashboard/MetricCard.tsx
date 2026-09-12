import type { Icon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

import { METRIC } from "@/design/layout";
import { TierBadge } from "@/components/ui/pill";
import type { Tier } from "@/data/assessment";

/**
 * The metric card from Figma node `20165:34889` (`metrics / card`).
 *
 * ```
 * card    260x120   #FFFFFF  r12  1px #DFE1E7   padding 16, column gap 24
 *   head  228x40    row, gap 12, centred
 *     tile  40x40   #F6F8FA  r8   icon 24 in #2B6BE2
 *     text          label 18/24 500 · sub 12/16 400 #6F6F6F
 *   value   ...x24  row, gap 8, baselines aligned
 *     number 24/24 500      unit 14/20 400 #6F6F6F
 * ```
 *
 * Two departures from the source, both recorded in `design/layout.ts`: its 25
 * and 19 line heights become 24 and 16, and the head/value gap goes 20 to 24 to
 * keep the card at exactly 120. Geometry, palette, radii and the icon tile are
 * the source's.
 *
 * The label block is `flex-1` rather than the source's fixed 148, so a longer
 * label uses the 28px the source leaves empty on the right.
 */
export function MetricCard({
  icon: Icon, label, sub, children,
}: {
  icon: Icon;
  label: string;
  /** Omitted on the status card, exactly as the source omits it. */
  sub?: string;
  children: ReactNode;
}) {
  return (
    <article
      style={{
        height: METRIC.height,
        borderRadius: METRIC.radius, padding: METRIC.padding,
        gap: METRIC.gap,
      }}
      className="flex min-w-0 flex-col border border-[#DFE1E7] bg-white"
    >
      <div
        style={{ height: METRIC.headHeight, gap: METRIC.headGap }}
        className="flex shrink-0 items-center"
      >
        <span
          style={{
            width: METRIC.tileSize, height: METRIC.tileSize,
            borderRadius: METRIC.tileRadius,
          }}
          className="flex shrink-0 items-center justify-center bg-[#F6F8FA]"
        >
          {/* Brand blue on the tile, as in the source. */}
          <Icon size={METRIC.tileIconSize} className="text-[#2B6BE2]" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate text-[18px] font-medium leading-6 text-[#0D0D12]">
            {label}
          </p>
          {sub && (
            <p className="truncate text-[12px] leading-4 text-[#6F6F6F]">{sub}</p>
          )}
        </div>
      </div>
      {children}
    </article>
  );
}

/**
 * A number and its unit, baselines aligned. Cards one to three.
 *
 * The provenance tier sits here rather than on the label, because it describes
 * the figure. `docs/DESIGN-SYSTEM.md`: a tier badge goes beside the number it
 * qualifies, never in a footnote — and a number with no provenance is not
 * shippable.
 */
export function MetricValue({
  value, unit, tier,
}: { value: string; unit: string; tier?: Tier }) {
  return (
    <p
      style={{ height: METRIC.valueHeight, gap: METRIC.valueGap }}
      className="flex shrink-0 items-baseline"
    >
      <span className="text-[24px] font-medium leading-6 tracking-[-0.01em] text-[#0D0D12]">
        {value}
      </span>
      <span className="min-w-0 flex-1 truncate text-[14px] leading-5 text-[#6F6F6F]">
        {unit}
      </span>
      {tier && <TierBadge tier={tier} className="shrink-0 self-center" />}
    </p>
  );
}

/**
 * The full-width tinted pill on the fourth card. The source is `ON` in
 * `#28806F` on `#EFFEFA`; the tone follows the answer rather than being fixed,
 * because "not eligible" is a result this product has to be able to show.
 */
export function MetricPill({
  children, tone = "good",
}: { children: ReactNode; tone?: "good" | "warn" }) {
  const skin = tone === "good"
    ? "bg-[#EFFEFA] text-[#28806F]"
    : "bg-[#FFF8EB] text-[#8F6212]";
  return (
    <p
      style={{ height: METRIC.pillHeight, borderRadius: METRIC.pillRadius }}
      className={`flex shrink-0 items-center justify-center text-[18px] font-medium leading-6 ${skin}`}
    >
      {children}
    </p>
  );
}

/**
 * The row. The source is four fixed 260px cards 20 apart in an 1100px band,
 * which is exactly what this produces at the width the source was drawn for:
 * a 1440 window leaves 1104 inside the page card, and four columns of that
 * with three 20px gaps are 261 each.
 *
 * It is a grid rather than four fixed cards, so a narrower window drops to
 * three columns and then two instead of scrolling sideways. A row of headline
 * figures is content, and content must not hide behind a scroll edge — the
 * hidden scrollbar is for the navigation rail only.
 */
export function MetricRow({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        gap: METRIC.rowGap,
        gridTemplateColumns: `repeat(auto-fit, minmax(${METRIC.minWidth}px, 1fr))`,
      }}
      className="grid shrink-0"
    >
      {children}
    </div>
  );
}
