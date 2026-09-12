import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

/** Above this the rail shows labels; below it, icons only. */
const RAIL_LABELS_ABOVE = 1200;
/** Below this the rail leaves the layout and becomes an overlay. */
const RAIL_OVERLAY_BELOW = 768;

/**
 * The app frame. Three states rather than one, which is the convention every
 * current dashboard follows (Linear, Stripe, Vercel all do this):
 *
 *   >= 1200   256px rail with labels
 *   768-1199  68px icon rail
 *   < 768     no rail in the layout; a burger opens it as an overlay
 *
 * It used to be 256px at every width, so on an 820px window the rail took a
 * third of the screen and the content columns collapsed to 107px.
 *
 * `collapsed` stays user-controllable above 768 — the width only *forces* a
 * default, it does not lock the toggle.
 */
export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [overlay, setOverlay] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const fit = () => {
      const w = window.innerWidth;
      setOverlay(w < RAIL_OVERLAY_BELOW);
      setCollapsed(w < RAIL_LABELS_ABOVE);
      if (w >= RAIL_OVERLAY_BELOW) setSheetOpen(false);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const railWidth = overlay ? 0 : collapsed ? 68 : 256;

  return (
    <div className="flex h-screen overflow-hidden bg-[#F4F7F9] font-sans">
      {!overlay && (
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(v => !v)} />
      )}

      {/* Below 768 the same rail arrives as an overlay, so the nav is never
          unreachable — it is the identical component, not a second one. */}
      {overlay && sheetOpen && (
        <>
          <button
            aria-label="Close navigation"
            onClick={() => setSheetOpen(false)}
            className="fixed inset-0 z-40 bg-[#132649]/30"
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
          transition: 'margin-left 280ms cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <Topbar
          onOpenNav={overlay ? () => setSheetOpen(true) : undefined}
          navIcon={Menu}
        />
        <main className="flex-1 overflow-y-auto px-4 pb-8 sm:px-6 xl:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
