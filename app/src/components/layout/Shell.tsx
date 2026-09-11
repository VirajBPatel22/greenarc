import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { assessment, fmtInt } from "@/data/assessment";
import { PAGE } from "@/design/layout";
import { NAV } from "./nav";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

/**
 * The page frame, from Figma node `20165:34889`.
 *
 * ```
 * page      1440x1024  #F6F8FA   row gap 20
 *   sidebar  261x1024  #FFFFFF
 *   column  1140x1005  at 281,19   column gap 20
 *     topbar 1140x52
 *     card   1140x916  #FFFFFF  r24  padding 20  gap 20
 * ```
 *
 * 261 + 20 = 281, and 281 + 1140 = 1421 against a 1440 page, so the column
 * carries 19px of slack on the right and the same above. It is bottom-aligned
 * in the source, which is where the 19px top inset comes from.
 *
 * Two things here are ours rather than the file's, because the file is a single
 * 1440 artboard and this has to survive a real browser window:
 *
 * - the column is fluid, so it measures exactly 1140 at 1440 and degrades
 *   sensibly either side of that;
 * - the sidebar collapses to a 72px rail, by its own toggle or on its own below
 *   1180px, since 261px of a 1000px window is a quarter of the screen.
 */
export function Shell() {
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const fit = () => setCollapsed(window.innerWidth < PAGE.collapseBelow);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const item = NAV.flatMap((s) => s.items).find((i) => i.to === pathname);

  return (
    <div className="flex min-h-screen bg-[#F6F8FA]">
      {/* Sticky and viewport-tall, so the nav scrolls inside the rail. */}
      <div className="sticky top-0 h-screen shrink-0">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      </div>

      <div
        style={{ padding: PAGE.padding, gap: PAGE.gap }}
        className="flex min-w-0 flex-1 flex-col"
      >
        <Topbar title={item?.label ?? "GreenArc"} sub={SUBTITLE} />
        <Outlet />
      </div>
    </div>
  );
}

/**
 * Never "live", "real-time" or "12s ago". The assessment is computed from a
 * bill, and saying otherwise invites the one question this product least wants
 * asked.
 */
const SUBTITLE = `From a billed ${fmtInt(assessment.closure.billedKwh)} kWh`;
