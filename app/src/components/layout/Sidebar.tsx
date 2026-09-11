import { SidebarSimple, Sparkle } from "@phosphor-icons/react";
import { cva } from "class-variance-authority";
import { NavLink } from "react-router-dom";

import { SIDEBAR } from "@/design/layout";
import { cn } from "@/lib/utils";
import { KIT_NAV, NAV, type NavItem, type NavSection } from "./nav";

/**
 * Primary navigation. Figma node `20165:42879` ("sidebar") is the reference for
 * palette, type and the active rail; sizes are shadcn/ui's, via
 * `design/layout.ts`.
 *
 * ```
 * aside 256          padding 8
 *   heading           40   logo + toggle, pinned
 *   scroll region          sections 8 apart
 *     label           32   12px medium, muted
 *     row             32   icon 16 + label 14, gap 8, 4 apart
 *   Upgrade Card           last, so nothing sits under it
 * ```
 *
 * Three things here are structural rather than cosmetic.
 *
 * **Only the region below the header scrolls,** so a scrollbar can never be
 * drawn over the collapse toggle. It was, because the whole aside scrolled and
 * the toggle sat a few pixels from its right edge.
 *
 * **The scrollbar is hidden** (`.scrollbar-none`). The rail is a fixed list in
 * a fixed column; a track down the side of it is noise, and on this content it
 * only appears on a short window.
 *
 * **Collapsing moves no row.** The card is the only element whose height
 * changes between states, so it goes last, below every section including
 * Others. Put anything under it and that difference shoves it down the rail
 * every time the toggle is pressed.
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

  return (
    <aside
      data-collapsed={collapsed}
      style={{
        width: collapsed ? SIDEBAR.collapsedWidth : SIDEBAR.width,
        padding: SIDEBAR.padding,
      }}
      className="flex h-full shrink-0 flex-col overflow-hidden border-r border-[#ECEFF3] bg-white font-sans transition-[width] duration-150 ease-out"
    >
      <header
        style={{ height: SIDEBAR.headerHeight }}
        className="flex shrink-0 items-center justify-between"
      >
        {!collapsed && (
          <span className="flex items-center gap-2 overflow-hidden pl-2">
            <img src="/mark.svg" alt="" className="h-5 w-[25px] shrink-0 object-contain" />
            <span className="whitespace-nowrap text-[15px] font-semibold leading-5 tracking-[-0.01em] text-[#0D0D12]">
              GreenArc
            </span>
          </span>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          aria-expanded={!collapsed}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#8A9099] outline-none transition-colors hover:bg-[#F4F5F7] hover:text-[#0D0D12] focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
        >
          <SidebarSimple size={18} />
        </button>
      </header>

      {/* Everything below the pinned header scrolls together, without a bar. */}
      <div
        style={{ gap: SIDEBAR.sectionGap }}
        className="scrollbar-none flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden"
      >
        <nav style={{ gap: SIDEBAR.sectionGap }} className="flex shrink-0 flex-col">
          <Section section={overview} {...pass} />
          <Section section={facility} {...pass} />
          <Section section={reports} {...pass} />
          <Section section={others} {...pass} />
        </nav>

        <div style={{ paddingTop: SIDEBAR.sectionGap }} className="mt-auto shrink-0">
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
    <div className="flex flex-col">
      {collapsed ? (
        <span
          aria-hidden
          style={{ height: SIDEBAR.labelHeight }}
          className="flex items-center justify-center"
        >
          <span className="h-px w-4 bg-[#E4E6EA]" />
        </span>
      ) : (
        <p
          style={{ height: SIDEBAR.labelHeight, paddingInline: SIDEBAR.rowPaddingX }}
          className="flex items-center whitespace-nowrap text-[12px] font-medium leading-4 text-[#8A9099]"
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
 * One navigation row. The active state is the source's — a `#2B6BE2` rail down
 * a square left edge over a tinted fill — with the icon and label taking the
 * brand colour too, which the source does not do. At 14px on white, fill alone
 * is a weak signal.
 */
const row = cva(
  [
    "relative flex items-center overflow-hidden rounded-md outline-none",
    "transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2B6BE2]",
  ],
  {
    variants: {
      state: {
        active: "bg-[#F1F5FD] font-medium text-[#2B6BE2]",
        idle: "font-normal text-[#43485A] hover:bg-[#F4F5F7] hover:text-[#0D0D12]",
      },
      collapsed: { true: "justify-center", false: "" },
    },
    defaultVariants: { state: "idle", collapsed: false },
  },
);

function Row({
  item, forced, collapsed,
}: { item: NavItem; forced?: boolean; collapsed?: boolean }) {
  const Icon = item.icon;
  const on = (isActive: boolean) => isActive || Boolean(forced);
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
        row({ state: on(isActive) ? "active" : "idle", collapsed })
      }
    >
      {({ isActive }) => (
        <>
          {on(isActive) && !collapsed && (
            <span
              aria-hidden
              style={{ width: SIDEBAR.railWidth }}
              className="absolute inset-y-1 left-0 rounded-r-sm bg-[#2B6BE2]"
            />
          )}
          <Icon
            size={SIDEBAR.iconSize}
            weight={on(isActive) ? "fill" : "regular"}
            className="shrink-0"
          />
          {!collapsed && (
            <span className={cn("truncate whitespace-nowrap text-[14px] leading-5")}>
              {item.label}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

/**
 * The source calls this the Pro Plan card. Same idea, carrying what this
 * product has to sell: the step from a derived assessment to a metered one.
 *
 * The button is the source's vertical gradient, `#2B6BE2` to `#5589E8`, with a
 * 1px gradient border from `#80A6EE` to `#2B6BE2`. The padding box has to be
 * painted opaque or the border gradient shows through the middle.
 *
 * Collapsed, it keeps its slot as a single tile.
 */
function UpgradeCard({ collapsed }: { collapsed?: boolean }) {
  if (collapsed) {
    return (
      <button
        type="button"
        title="Walk-through audit — connect a meter"
        className="flex h-8 w-8 shrink-0 items-center justify-center self-center rounded-md border border-[#E4E6EA] bg-[#F6F8FA] text-[#2B6BE2] outline-none transition-colors hover:bg-[#F1F5FD] focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
      >
        <Sparkle size={16} weight="fill" />
      </button>
    );
  }

  return (
    <div
      style={{ height: SIDEBAR.cardHeight }}
      className="flex shrink-0 flex-col gap-2 rounded-lg border border-[#E4E6EA] bg-[#FBFCFD] p-3"
    >
      <p className="flex items-center gap-2 text-[13px] font-semibold leading-5 text-[#0D0D12]">
        <Sparkle size={16} weight="fill" className="shrink-0 text-[#2B6BE2]" />
        Walk-through audit
      </p>
      <p className="text-[12px] leading-4 text-[#6F6F6F]">
        Derived from documents. Add a meter for &plusmn;2% bands.
      </p>
      <button
        type="button"
        className="mt-auto h-8 shrink-0 rounded-md border border-transparent px-3 text-[12px] font-medium leading-4 text-white outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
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
