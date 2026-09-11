import { PanelLeft } from "lucide-react";
import { NavLink } from "react-router-dom";

import { cn } from "@/lib/utils";
import { NAV } from "./nav";

/**
 * Reproduced from the Figma sidebar: 261 wide, inner frames inset 12,
 * nav block at y=16, upgrade card at y=576 (236x180), trailing section at
 * y=776. Item rows are 44 tall with a 3px active rail.
 */
export function Sidebar() {
  const [main, trailing] = [NAV.slice(0, 3), NAV.slice(3)];

  return (
    <aside className="flex w-[261px] shrink-0 flex-col bg-white px-3 pb-4 pt-4">
      <div className="mb-6 flex items-center justify-between px-3">
        <div className="flex items-center gap-2">
          <img src="/mark.svg" alt="" className="size-[26px]" />
          <span className="text-[18px] font-bold tracking-tight text-[#0D0D12]">
            GreenArc
          </span>
        </div>
        <PanelLeft className="size-[18px] text-[#A4ACB9]" strokeWidth={1.8} />
      </div>

      <nav className="flex flex-col gap-5">
        {main.map((section) => (
          <Section key={section.heading} section={section} />
        ))}
      </nav>

      {/* Upgrade card: 236x180, radius 16, 1px border, white */}
      <div className="mt-6 rounded-2xl border border-[#DFE1E7] p-4">
        <span className="grid size-9 place-items-center rounded-[10px] bg-[#2D71F7]">
          <svg viewBox="0 0 20 20" className="size-4 fill-white">
            <path d="M10 1.5 12.2 7h5.8l-4.7 3.6 1.8 5.6L10 12.8 4.9 16.2l1.8-5.6L2 7h5.8L10 1.5Z" />
          </svg>
        </span>
        <p className="mt-3 text-[15px] font-bold text-[#0D0D12]">Walk-through audit</p>
        <p className="mt-1 font-body text-[11px] leading-relaxed text-[#666D80]">
          Derived from documents. Connect a meter to narrow the bands from
          ±15% to ±2%.
        </p>
        <button className="mt-3 h-9 w-full rounded-[10px] bg-[#2D71F7] text-[13px] font-semibold text-white">
          Connect a meter
        </button>
      </div>

      <nav className="mt-6 flex flex-col gap-5">
        {trailing.map((section) => (
          <Section key={section.heading} section={section} />
        ))}
      </nav>
    </aside>
  );
}

function Section({ section }: { section: (typeof NAV)[number] }) {
  return (
    <div>
      <p className="mb-1 px-3 font-body text-[12px] text-[#818898]">
        {section.heading}
      </p>
      {section.items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/"}
          className={({ isActive }) =>
            cn(
              "relative flex h-11 items-center gap-3 rounded-[10px] px-3 text-[14px]",
              isActive
                ? "bg-[#EFF4FF] font-semibold text-[#2D71F7]"
                : "font-medium text-[#36394A] hover:bg-[#F6F8FA]",
              !item.ready && "text-[#A4ACB9]",
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 h-5 w-[3px] rounded-r-pill bg-[#2D71F7]" />
              )}
              <item.icon className="size-[18px]" strokeWidth={1.8} />
              <span className="flex-1 truncate">{item.label}</span>
              {!item.ready && (
                <span className="font-body text-[10px] text-[#C1C7D0]">soon</span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </div>
  );
}
