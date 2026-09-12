import { NavLink, useNavigate } from "react-router-dom";
import { CaretLeft, CaretRight, PlusSquare } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { NAV } from "./nav";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const route = (to: string) => {
  if (to === "/") return "/dashboard";
  if (to === "/assets") return "/asset-register";
  if (to === "/plant") return "/plant-flow";
  if (to === "/actions") return "/action-plan";
  if (to === "/report") return "/reports";
  return to;
};

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const navigate = useNavigate();
  return (
    <aside
      className="fixed left-0 top-0 z-30 flex h-screen flex-col overflow-hidden border-r border-neutral-300 bg-white"
      style={{
        width: collapsed ? "68px" : "256px",
        transition: "width 280ms cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      <div className="flex h-16 shrink-0 items-center border-b border-neutral-200 px-3">
        <a
          href={(import.meta.env.VITE_LANDING_URL as string | undefined) ?? "/"}
          title="Back to landing page"
          className="flex min-w-0 shrink-0 items-center gap-0 hover:opacity-75 transition-opacity"
        >
          <img src="/mark.svg" alt="GreenArc" width={24} height={21} className="shrink-0" />
          {!collapsed && (
            <span className="ml-3 truncate text-[18px] font-medium tracking-tight text-black">
              GreenArc
            </span>
          )}
        </a>
        <button
          type="button"
          onClick={onToggle}
          className="ml-auto grid size-8 place-items-center rounded-lg text-neutral-700 hover:bg-neutral-50 hover:text-brand-600"
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
        >
          {collapsed ? <CaretRight size={16} /> : <CaretLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 scrollbar-none" aria-label="Sections">
        {NAV.map((group, idx) => (
          <div key={group.heading} className={idx > 0 ? "mt-4" : ""}>
            {collapsed ? (
              idx > 0 && <div className="mx-auto mb-2 h-px w-4 bg-neutral-300" />
            ) : (
              <p className="mb-1 px-1 text-[12px] font-medium uppercase tracking-[0.08em] text-neutral-500">
                {group.heading}
              </p>
            )}
            <ul className="flex flex-col gap-0.5">
              {group.items
                .filter((item) => item.to !== "/kit" && item.to !== "/compare")
                .map((item) => {
                  const Ico = item.icon;
                  const to = route(item.to);
                  return (
                    <li key={to}>
                      <NavLink
                        to={to}
                        end={to === "/dashboard"}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          cn(
                            "relative flex h-10 items-center gap-2 overflow-hidden px-3 text-[14px] font-medium",
                            collapsed && "justify-center px-0",
                            isActive
                              ? "bg-neutral-100 text-brand-600"
                              : "text-neutral-700 hover:bg-neutral-50 hover:text-black",
                          )
                        }
                        style={{ borderRadius: collapsed ? 8 : "0 8px 8px 0" }}
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && !collapsed && (
                              <span className="absolute inset-y-0 left-0 w-[3px] bg-brand-600" aria-hidden />
                            )}
                            <Ico size={20} weight={isActive ? "fill" : "regular"} aria-hidden />
                            {!collapsed && <span className="truncate">{item.label}</span>}
                          </>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </nav>

      {!collapsed && (
        <div className="shrink-0 p-3">
          <div className="rounded-xl border border-neutral-300 bg-white p-4">
            <div className="fig-tile mb-3 text-brand-600">
              <PlusSquare size={20} />
            </div>
            <h4 className="mb-1 text-[14px] font-medium text-black">Audit pack</h4>
            <p className="mb-3 text-[12px] leading-[1.55] text-ui-muted">
              Published figures, citations, and the MACC bundle in one export.
            </p>
            <Button variant="primary" size="small" className="w-full" onClick={() => navigate("/reports")}>
              Open report
            </Button>
          </div>
        </div>
      )}
    </aside>
  );
}
