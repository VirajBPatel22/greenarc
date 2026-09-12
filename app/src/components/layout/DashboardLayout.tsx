import { useEffect, useState } from "react";

import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CommandPalette } from "./CommandPalette";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

const RAIL_OVERLAY_BELOW = 768;
const LS_KEY = "sidebar-collapsed";

function readCollapsed(): boolean {
  const stored = localStorage.getItem(LS_KEY);
  if (stored !== null) return stored === "true";
  // No preference yet — default based on viewport
  return window.innerWidth < 1200;
}

export function DashboardLayout({ children, title, subtitle }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState<boolean>(readCollapsed);
  const [overlay, setOverlay] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [cmd, setCmd] = useState(false);

  // Only manage overlay (mobile drawer) on resize — never touch collapsed from here
  useEffect(() => {
    const fit = () => {
      const w = window.innerWidth;
      setOverlay(w < RAIL_OVERLAY_BELOW);
      if (w >= RAIL_OVERLAY_BELOW) setSheetOpen(false);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCmd((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggle = () => {
    setCollapsed((v) => {
      const next = !v;
      localStorage.setItem(LS_KEY, String(next));
      return next;
    });
  };

  const railWidth = overlay ? 0 : collapsed ? 68 : 256;

  return (
    <div className="flex h-screen overflow-hidden bg-ui-page font-sans">
      {!overlay && (
        <Sidebar collapsed={collapsed} onToggle={toggle} />
      )}

      {overlay && sheetOpen && (
        <>
          <button
            aria-label="Close navigation"
            onClick={() => setSheetOpen(false)}
            className="fixed inset-0 z-40 bg-black/20"
          />
          <div className="fixed inset-y-0 left-0 z-50">
            <Sidebar collapsed={false} onToggle={() => setSheetOpen(false)} />
          </div>
        </>
      )}

      <div
        className="flex h-screen flex-1 flex-col overflow-hidden"
        style={{
          marginLeft: `${railWidth}px`,
          transition: "margin-left 280ms cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <Topbar
          onOpenNav={overlay ? () => setSheetOpen(true) : undefined}
          onOpenSearch={() => setCmd(true)}
          title={title}
          subtitle={subtitle}
        />
        <main className="flex-1 flex flex-col overflow-y-auto px-4 pb-4 sm:px-6 xl:px-8">
          {children}
        </main>
      </div>

      <CommandPalette open={cmd} onClose={() => setCmd(false)} />
    </div>
  );
}
