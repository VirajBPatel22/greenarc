import { ArrowElbowDownLeft, MagnifyingGlass } from "@phosphor-icons/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Kbd } from "../ui";
import { ALL_ITEMS } from "./nav";

/**
 * ⌘K. A real command menu, not a hint that does nothing — the shortcut is
 * drawn in the header, so it has to work.
 *
 * Keyboard is the whole point: ↑ ↓ move, ⏎ opens, Esc closes, and the list
 * filters on label, group and hint so "payback" finds the Action Plan.
 * Focus returns to whatever opened it.
 */
export function CommandMenu({
  open, onClose,
}: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const opener = useRef<Element | null>(null);

  const hits = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return ALL_ITEMS;
    return ALL_ITEMS.filter((it) =>
      `${it.label} ${it.group} ${it.hint} ${it.was}`.toLowerCase().includes(needle));
  }, [q]);

  // Remember who opened it so focus can go back there on close.
  useEffect(() => {
    if (open) {
      opener.current = document.activeElement;
      setQ("");
      setI(0);
      input.current?.focus();
    } else if (opener.current instanceof HTMLElement) {
      opener.current.focus();
    }
  }, [open]);

  useEffect(() => { setI(0); }, [q]);

  // Keep the active option in view when arrowing past the fold.
  useEffect(() => {
    listRef.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [i]);

  if (!open) return null;

  const go = (to: string) => { onClose(); navigate(to); };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setI((n) => (n + 1) % Math.max(hits.length, 1)); return; }
    if (e.key === "ArrowUp") { e.preventDefault(); setI((n) => (n - 1 + hits.length) % Math.max(hits.length, 1)); return; }
    if (e.key === "Enter" && hits[i]) { e.preventDefault(); go(hits[i].to); }
  };

  let lastGroup = "";

  return (
    <div
      className="ga-cmd__veil"
      role="presentation"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="ga-cmd"
        role="dialog"
        aria-modal="true"
        aria-label="Go to"
        onKeyDown={onKeyDown}
      >
        <div className="ga-cmd__field">
          <MagnifyingGlass size={20} aria-hidden />
          <input
            ref={input}
            className="ga-cmd__input"
            placeholder="Go to a screen, or search what it answers"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            role="combobox"
            aria-expanded
            aria-controls="ga-cmd-list"
            aria-activedescendant={hits[i] ? `ga-cmd-${i}` : undefined}
            autoComplete="off"
          />
          <Kbd>Esc</Kbd>
        </div>

        {hits.length === 0 ? (
          <p className="ga-cmd__none">
            Nothing matches &ldquo;{q}&rdquo;. Ten screens exist so far; the
            rest of the assessment is still being built.
          </p>
        ) : (
          <ul className="ga-cmd__list" id="ga-cmd-list" role="listbox" ref={listRef}>
            {hits.map((it, n) => {
              const head = it.group !== lastGroup ? (lastGroup = it.group) : null;
              const Ico = it.icon;
              return (
                <li key={it.to + it.label} role="presentation">
                  {head && <div className="ga-cmd__group" role="presentation">{head}</div>}
                  <button
                    id={`ga-cmd-${n}`}
                    type="button"
                    role="option"
                    aria-selected={n === i}
                    data-active={n === i}
                    className="ga-cmd__opt"
                    onMouseEnter={() => setI(n)}
                    onClick={() => go(it.to)}
                  >
                    <Ico size={16} aria-hidden />
                    {it.label}
                    <span className="ga-cmd__opt-hint">{it.hint}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="ga-cmd__foot">
          <span><Kbd>↑</Kbd><Kbd>↓</Kbd> move</span>
          <span><Kbd><ArrowElbowDownLeft size={11} /></Kbd> open</span>
          <span><Kbd>Esc</Kbd> close</span>
        </div>
      </div>
    </div>
  );
}
