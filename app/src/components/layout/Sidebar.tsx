import { NavLink } from "react-router-dom";

import { cn } from "@/lib/utils";
import { NAV } from "./nav";

export function Sidebar() {
  return (
    <aside className="flex w-[264px] shrink-0 flex-col border-r border-neutral-300 bg-white">
      <div className="flex items-center gap-2.5 px-6 py-5">
        <img src="/mark.svg" alt="" className="size-7" />
        <span className="text-lg font-bold tracking-tight text-neutral-1000">
          GreenArc
        </span>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-4 pb-4">
        {NAV.map((section) => (
          <div key={section.heading} className="space-y-1">
            <p className="px-3 pb-1 font-body text-xs text-neutral-600">
              {section.heading}
            </p>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                title={item.ready ? undefined : "Not built yet"}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                    isActive
                      ? "bg-brand-50 font-semibold text-brand-600"
                      : "font-medium text-neutral-800 hover:bg-neutral-100",
                    !item.ready && "text-neutral-500",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        "-ml-3 h-5 w-[3px] rounded-pill",
                        isActive ? "bg-brand-500" : "bg-transparent",
                      )}
                    />
                    <item.icon className="size-[18px]" strokeWidth={1.8} />
                    <span className="flex-1">{item.label}</span>
                    {!item.ready && (
                      <span className="rounded-pill bg-neutral-100 px-1.5 py-0.5 font-body text-[10px] text-neutral-600">
                        soon
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="m-4 rounded-card border border-neutral-300 bg-neutral-50 p-4">
        <p className="text-sm font-semibold text-neutral-1000">
          Walk-through audit
        </p>
        <p className="mt-1 font-body text-xs leading-relaxed text-neutral-700">
          This assessment is derived from documents. Connect a meter to narrow
          the bands from ±15% to ±2%.
        </p>
      </div>
    </aside>
  );
}
