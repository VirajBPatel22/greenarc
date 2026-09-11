import { SidebarSimple, Sparkle } from "@phosphor-icons/react";
import { NavLink } from "react-router-dom";

import { cn } from "@/lib/utils";
import { KIT_NAV, NAV, type NavItem, type NavSection } from "./nav";

/**
 * Reproduced from Figma node `20165:42879` ("sidebar"), read property by
 * property rather than estimated from a render. Every number below is in the
 * file; none of it is a judgement call.
 *
 * ```
 * aside          261x1024  #FFFFFF   column gap 20  padding 16/12/20/12
 *   Frame 14     237x540             column gap 32
 *     heading    237x36              row, space-between, centre
 *       logo     127x36              icon box 42x36 (py 6) + label
 *       toggle    24x24              SidebarSimple
 *     nav        237x472             column gap 24
 *       section  237x…               column gap 12
 *         label  237x26              Inter 400 16/26  #6F6F6F
 *         rows   237x…               column gap 12
 *   card         236x180  r12        1px #DFE1E7, padding 12, column gap 12
 *   others       237x122             column gap 12
 * ```
 *
 * Row: `237 x h`, row layout, gap 8, padding 8/12, centred. Radius `0 8 8 0` —
 * square on the left, because the active state is a 3px `#2B6BE2` rail drawn
 * *inside* the box. Drawn as an overlay rather than a `border-left`, so the
 * label does not shift 3px when a row becomes active.
 *
 * Type throughout is Inter: 500 18/25 for the wordmark, 400 16/26 for a section
 * label, 400 14/22 for a row. The active row is 400 too — it is marked by fill
 * and rail, not by weight.
 *
 * The collapsed rail is ours, not the file's: the source is a single 1440
 * artboard with no collapsed state, but the toggle is drawn in it and a control
 * that does nothing is worse than no control. Expanded is the exact
 * reproduction; collapsed keeps the same rows at the same heights with the
 * labels and the card removed.
 */
export function Sidebar({
  labels = "greenarc",
  activePath,
  collapsed = false,
  onToggle,
}: {
  labels?: "greenarc" | "kit";
  /** Forces a row active regardless of the route, for the comparison page. */
  activePath?: string;
  collapsed?: boolean;
  onToggle?: () => void;
}) {
  const sections = labels === "kit" ? KIT_NAV : NAV;
  const [overview, facility, reports, others] = sections;
  const pass = { activePath, collapsed };

  return (
    <aside
      style={{ width: collapsed ? 72 : 261 }}
      className="flex h-full shrink-0 flex-col gap-5 overflow-y-auto overflow-x-hidden bg-white pb-5 pl-3 pr-3 pt-4 font-sans transition-[width] duration-200"
    >
      {/* Frame 14 — heading and the three upper sections, column gap 32 */}
      <div className="flex flex-col gap-8">
        <header className="flex h-9 items-center justify-between">
          {!collapsed && (
            <div className="flex items-center">
              {/* Icon box is 42x36 with 6px of vertical padding; mark is 38x24. */}
              <span className="flex h-9 w-[42px] items-center justify-center">
                <img src="/mark.svg" alt="" className="h-6 w-[38px] object-contain" />
              </span>
              <span className="text-[18px] font-medium leading-[25px] text-black">
                GreenArc
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            aria-expanded={!collapsed}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-black outline-none hover:text-[#2B6BE2] focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
          >
            <SidebarSimple size={24} />
          </button>
        </header>

        <nav className="flex flex-col gap-6">
          <Section section={overview} {...pass} />
          <Section section={facility} {...pass} />
          <Section section={reports} {...pass} />
        </nav>
      </div>

      {!collapsed && <UpgradeCard />}

      <Section section={others} {...pass} />
    </aside>
  );
}

function Section({
  section, activePath, collapsed,
}: { section: NavSection; activePath?: string; collapsed?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      {collapsed ? (
        <span aria-hidden className="mx-3 h-px bg-[#ECEFF3]" />
      ) : (
        <p className="text-[16px] font-normal leading-[26px] text-[#6F6F6F]">
          {section.heading}
        </p>
      )}
      <div className="flex flex-col gap-3">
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

function Row({
  item, forced, collapsed,
}: { item: NavItem; forced?: boolean; collapsed?: boolean }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === "/"}
      title={collapsed ? item.label : undefined}
      style={{ height: item.h }}
      className={({ isActive }) =>
        cn(
          "relative flex items-center gap-2 rounded-r-lg outline-none",
          "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2B6BE2]",
          collapsed ? "justify-center px-0" : "px-3",
          isActive || forced ? "bg-[#F6F8FA]" : "hover:bg-[#F6F8FA]/60",
        )
      }
    >
      {({ isActive }) => (
        <>
          {(isActive || forced) && (
            <span className="absolute inset-y-0 left-0 w-[3px] bg-[#2B6BE2]" />
          )}
          <Icon size={item.iconSize} className="shrink-0 text-black" />
          {!collapsed && (
            <span className="truncate text-[14px] font-normal leading-[22px] text-black">
              {item.label}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

/**
 * Figma calls this the Pro Plan card. Same box — 236x180, radius 12, 1px
 * `#DFE1E7` — carrying what this product actually offers to upsell: the step
 * from a derived assessment to a metered one.
 *
 * The button is a vertical gradient, `#2B6BE2` to `#5589E8`, with a 1px
 * gradient border running `#80A6EE` to `#2B6BE2`. The padding box has to be
 * painted opaque or the border gradient shows through the middle.
 */
function UpgradeCard() {
  return (
    <div className="flex h-[180px] w-[236px] flex-col gap-3 rounded-xl border border-[#DFE1E7] bg-white p-3">
      <div className="flex flex-col gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-[7px] border border-[#ECEFF3] bg-[#F6F8FA]">
          <Sparkle size={20} weight="fill" className="text-[#2B6BE2]" />
        </span>
        <div className="flex flex-col gap-2">
          <p className="text-[16px] font-medium leading-[26px] tracking-[-0.32px] text-black">
            Walk-through audit
          </p>
          <p className="text-[12px] font-normal leading-[19px] text-[#6F6F6F]">
            Derived from documents. Add a meter to narrow the bands to
            &plusmn;2%.
          </p>
        </div>
      </div>
      <button
        type="button"
        className="h-8 rounded-lg border border-transparent px-4 text-[12px] font-medium leading-[19px] text-white"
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
