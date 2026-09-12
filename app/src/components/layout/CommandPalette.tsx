import { MagnifyingGlass } from "@phosphor-icons/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { NAV } from "./nav";

const ITEMS = NAV.flatMap((g) =>
  g.items
    .filter((i) => i.to !== "/kit" && i.to !== "/compare")
    .map((i) => ({
      to: i.to === "/" ? "/dashboard" : i.to === "/assets" ? "/asset-register"
        : i.to === "/plant" ? "/plant-flow" : i.to === "/actions" ? "/action-plan"
        : i.to === "/report" ? "/reports" : i.to,
      label: i.label,
      group: g.heading,
      icon: i.icon,
    })),
);

export function CommandPalette({
  open, onClose,
}: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const hits = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return ITEMS;
    return ITEMS.filter((it) => `${it.label} ${it.group}`.toLowerCase().includes(needle));
  }, [q]);

  useEffect(() => {
    if (open) {
      setQ("");
      setI(0);
      input.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  const go = (to: string) => { onClose(); navigate(to); };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setI((n) => (n + 1) % Math.max(hits.length, 1)); return; }
    if (e.key === "ArrowUp") { e.preventDefault(); setI((n) => (n - 1 + hits.length) % Math.max(hits.length, 1)); return; }
    if (e.key === "Enter" && hits[i]) { e.preventDefault(); go(hits[i].to); }
  };

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-start justify-center bg-black/20 px-4 pt-[12vh]"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-[16px] border border-neutral-300 bg-white shadow-xl"
        role="dialog"
        aria-label="Search"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3">
          <MagnifyingGlass size={20} className="text-neutral-700" aria-hidden />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search everything..."
            className="min-w-0 flex-1 bg-transparent text-[16px] text-black outline-none placeholder:text-neutral-500"
          />
          <kbd className="rounded-md border border-neutral-300 bg-neutral-50 px-1.5 py-0.5 text-[11px] text-neutral-700">Esc</kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto p-2">
          {hits.map((it, n) => {
            const Ico = it.icon;
            return (
              <li key={it.to}>
                <button
                  type="button"
                  onMouseEnter={() => setI(n)}
                  onClick={() => go(it.to)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[14px] ${
                    n === i ? "bg-ui-tint text-brand-600" : "text-black hover:bg-neutral-50"
                  }`}
                >
                  <Ico size={16} aria-hidden />
                  {it.label}
                  <span className="ml-auto text-[12px] text-neutral-500">{it.group}</span>
                </button>
              </li>
            );
          })}
          {hits.length === 0 && (
            <li className="px-3 py-8 text-center text-[14px] text-neutral-700">Nothing matches “{q}”</li>
          )}
        </ul>
      </div>
    </div>
  );
}
