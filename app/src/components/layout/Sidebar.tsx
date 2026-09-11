import { SidebarSimple, Sparkle } from "@phosphor-icons/react";
import { cva } from "class-variance-authority";
import { NavLink } from "react-router-dom";

import { SIDEBAR } from "@/design/layout";
import { cn } from "@/lib/utils";
import { KIT_NAV, NAV, type NavItem, type NavSection } from "./nav";

/**
 * Primary navigation. The source is Figma node `20165:42879` ("sidebar"), and
 * the layer names below are its names so the mapping back stays obvious.
 *
 * ```
 * aside            header · scroll region
 *   heading        logo + collapse toggle          40 tall
 *   Frame 13       nav sections                    24 apart
 *     section      label 12/16 caps + rows         8 apart
 *       row        icon 20 + label, 40 tall        4 apart
 *   Upgrade Card
 *   Others         one more section
 * ```
 *
 * Sizes come from `design/layout.ts`, which records where they diverge from the
 * source and why. Three things here are structural rather than cosmetic:
 *
 * **Only the region below the header scrolls.** The toggle lives in the pinned
 * header, so the overlay scrollbar can never be drawn on top of it. It was,
 * because the whole aside scrolled and the toggle sat 12px from its right edge.
 *
 * **`scrollbar-gutter: stable`** reserves the gutter, so nothing shifts
 * sideways the moment the content grows past the viewport.
 *
 * **Collapsing moves no row.** The card is the only element whose height
 * changes — 204 expanded, a 40px tile collapsed — so it goes last, below every
 * section including Others. Put anything under it and that 164px difference
 * shoves it down the rail every time the toggle is pressed.
 */
export function Sidebar({
  labels = "greenarc",
  activePath,
  collapsed = false,
  onToggle,
}: {
  labels?: "greenarc" | "kit";
  /** Forces a row active regardless of the route, for the check page. */
  activePath?: string;
  collapsed?: boolean;
  onToggle?: () => void;
}) {
  const sections = labels === "kit" ? KIT_NAV : NAV;
  const [overview, facility, reports, others] = sections;
  const pass = { activePath, collapsed };
  const pad = collapsed ? SIDEBAR.collapsedPadding : SIDEBAR.padding;

  return (
    <aside
      data-collapsed={collapsed}
      style={{
        width: collapsed ? SIDEBAR.collapsedWidth : SIDEBAR.width,
        paddingLeft: pad,
        paddingRight: pad,
        paddingTop: SIDEBAR.padding,
        paddingBottom: SIDEBAR.padding,
      }}
      className="flex h-full shrink-0 flex-col overflow-hidden border-r border-[#ECEFF3] bg-white font-sans transition-[width,padding] duration-150 ease-out"
    >
      <header
        style={{ height: SIDEBAR.headerHeight }}
        className="flex shrink-0 items-center justify-between"
      >
        {!collapsed && (
          <span className="flex items-center gap-2 overflow-hidden">
            <img src="/mark.svg" alt="" className="h-6 w-[30px] shrink-0 object-contain" />
            <span className="whitespace-nowrap text-[17px] font-semibold leading-6 tracking-[-0.01em] text-[#0D0D12]">
              GreenArc
            </span>
          </span>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          aria-expanded={!collapsed}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#6F6F6F] outline-none transition-colors hover:bg-[#F6F8FA] hover:text-[#0D0D12] focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
        >
          <SidebarSimple size={20} />
        </button>
      </header>

      {/* Everything below the pinned header scrolls together. */}
      <div
        style={{ marginTop: SIDEBAR.sectionGap, scrollbarGutter: "stable" }}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden"
      >
        <nav
          style={{ gap: SIDEBAR.sectionGap }}
          className="flex shrink-0 flex-col"
        >
          <Section section={overview} {...pass} />
          <Section section={facility} {...pass} />
          <Section section={reports} {...pass} />
        </nav>

        {/* Others keeps its place in the flow. The card goes last and is the
            only thing that changes height on collapse, so nothing above it can
            be pushed around. */}
        <div style={{ marginTop: SIDEBAR.sectionGap }} className="shrink-0">
          <Section section={others} {...pass} />
        </div>

        <div
          style={{ paddingTop: SIDEBAR.sectionGap }}
          className="mt-auto shrink-0"
        >
          <UpgradeCard collapsed={collapsed} />
        </div>
      </div>
    </aside>
  );
}

function Section({
  section, activePath, collapsed,
}: { section: NavSection; activePath?: string; collapsed?: boolean }) {
  return (
    <div style={{ gap: SIDEBAR.labelGap }} className="flex flex-col">
      {collapsed ? (
        <span
          aria-hidden
          style={{ height: SIDEBAR.labelHeight }}
          className="flex items-center px-2"
        >
          <span className="h-px w-full bg-[#ECEFF3]" />
        </span>
      ) : (
        <p
          style={{ height: SIDEBAR.labelHeight, paddingInline: SIDEBAR.rowPaddingX }}
          className="flex items-center whitespace-nowrap text-[12px] font-semibold uppercase leading-4 tracking-[0.06em] text-[#8A9099]"
        >
          {section.heading}
        </p>
      )}
      <div style={{ gap: SIDEBAR.rowGap }} className="flex flex-col">
        {section.items.map((item) => (
          <Row
            key={item.to} item={item}
            forced={activePath === item.to} collapsed={collapsed}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * One navigation row. The active state is the source's: a `#2B6BE2` rail down
 * the left edge with the left corners square, over a tinted fill. The icon and
 * label take the brand colour too, which the source does not do — at 14px on
 * white, fill alone is a weak signal.
 */
const row = cva(
  [
    "group relative flex items-center rounded-r-lg outline-none",
    "transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2B6BE2]",
  ],
  {
    variants: {
      state: {
        active: "bg-[#F1F5FD] text-[#2B6BE2]",
        idle: "text-[#3F4451] hover:bg-[#F6F8FA] hover:text-[#0D0D12]",
      },
      collapsed: {
        true: "justify-center rounded-l-lg px-0",
        false: "",
      },
    },
    defaultVariants: { state: "idle", collapsed: false },
  },
);

function Row({
  item, forced, collapsed,
}: { item: NavItem; forced?: boolean; collapsed?: boolean }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === "/"}
      title={collapsed ? item.label : undefined}
      style={{
        height: SIDEBAR.rowHeight,
        gap: SIDEBAR.rowIconGap,
        paddingInline: collapsed ? 0 : SIDEBAR.rowPaddingX,
      }}
      className={({ isActive }) =>
        row({ state: isActive || forced ? "active" : "idle", collapsed })
      }
    >
      {({ isActive }) => (
        <>
          {(isActive || forced) && !collapsed && (
            <span
              aria-hidden
              style={{ width: SIDEBAR.railWidth }}
              className="absolute inset-y-0 left-0 rounded-l-[1px] bg-[#2B6BE2]"
            />
          )}
          <Icon
            size={SIDEBAR.iconSize}
            weight={isActive || forced ? "fill" : "regular"}
            className="shrink-0"
          />
          {!collapsed && (
            <span
              className={cn(
                "truncate whitespace-nowrap text-[14px] leading-5",
                isActive || forced ? "font-medium" : "font-normal",
              )}
            >
              {item.label}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

/**
 * The source calls this the Pro Plan card. Same idea — a bordered card with an
 * icon tile, a title, a line of copy and a gradient button — carrying what this
 * product actually has to sell: the step from a derived assessment to a
 * metered one.
 *
 * The button is the source's vertical gradient, `#2B6BE2` to `#5589E8`, with a
 * 1px gradient border from `#80A6EE` to `#2B6BE2`. The padding box has to be
 * painted opaque or the border gradient shows through the middle.
 *
 * Collapsed, it keeps its slot as a single tile so nothing below it moves.
 */
function UpgradeCard({ collapsed }: { collapsed?: boolean }) {
  if (collapsed) {
    return (
      <button
        type="button"
        title="Walk-through audit — connect a meter"
        className="flex h-10 w-10 shrink-0 items-center justify-center self-center rounded-lg border border-[#ECEFF3] bg-[#F6F8FA] text-[#2B6BE2] outline-none transition-colors hover:bg-[#F1F5FD] focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
      >
        <Sparkle size={20} weight="fill" />
      </button>
    );
  }

  return (
    <div className="flex shrink-0 flex-col gap-3 rounded-xl border border-[#DFE1E7] bg-white p-4">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#ECEFF3] bg-[#F6F8FA]">
        <Sparkle size={18} weight="fill" className="text-[#2B6BE2]" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-[14px] font-semibold leading-5 text-[#0D0D12]">
          Walk-through audit
        </p>
        <p className="text-[12px] leading-[18px] text-[#6F6F6F]">
          Derived from documents. Add a meter to narrow the bands to
          &plusmn;2%.
        </p>
      </div>
      <button
        type="button"
        className="h-9 rounded-lg border border-transparent px-3 text-[13px] font-medium leading-5 text-white outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
        style={{
          backgroundImage:
            "linear-gradient(180deg, #2B6BE2 0%, #5589E8 100%), linear-gradient(180deg, #80A6EE 0%, #2B6BE2 100%)",
          backgroundOrigin: "padding-box, border-box",
          backgroundClip: "padding-box, border-box",
        }}
      >
        Connect a meter
      </button>
    </div>
  );
}

