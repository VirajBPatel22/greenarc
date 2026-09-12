import { List, SidebarSimple, Sparkle } from "@phosphor-icons/react";
import { NavLink } from "react-router-dom";

import { Button } from "../ui";
import { NAV, type NavGroup, type NavItem } from "./nav";

/**
 * Primary navigation. Structure from the kit's `sidebar` component set
 * (page 6041:51814), scale from `design/layout.ts`.
 *
 * Three things are structural rather than cosmetic:
 *
 * Only the region below the pinned head scrolls, so the overlay scrollbar can
 * never land on the collapse toggle.
 *
 * The promo slot is last. It is the one element whose height changes between
 * expanded and collapsed, and anything placed below it gets shoved down the
 * rail every time the toggle is pressed.
 *
 * Rows keep their height and order in both states, so collapsing changes the
 * width and nothing else.
 */
export function Rail({
  collapsed, onToggle, onNavigate,
}: { collapsed: boolean; onToggle?: () => void; onNavigate?: () => void }) {
  return (
    <nav className="ga-rail" data-collapsed={collapsed} aria-label="Sections">
      <div className="ga-rail__head">
        {!collapsed && (
          <span className="ga-rail__brand">
            <img src="/mark.svg" alt="" className="ga-rail__mark" />
            <span className="ga-rail__word">GreenArc</span>
          </span>
        )}
        {onToggle && (
          <button
            type="button"
            className="ga-iconbtn"
            style={{ border: 0, background: "transparent", width: "2rem", height: "2rem" }}
            onClick={onToggle}
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            aria-expanded={!collapsed}
          >
            <SidebarSimple size={18} aria-hidden />
          </button>
        )}
      </div>

      <div className="ga-rail__scroll">
        {NAV.map((group) => (
          <Group key={group.heading} group={group} collapsed={collapsed} onNavigate={onNavigate} />
        ))}

        <div className="ga-rail__foot">
          {collapsed ? (
            <button
              type="button"
              className="ga-iconbtn"
              style={{ margin: "0 auto", display: "flex" }}
              title="Walk-through audit — connect a meter for ±2% bands"
            >
              <Sparkle size={16} weight="fill" style={{ color: "var(--ga-accent)" }} aria-hidden />
            </button>
          ) : (
            <div className="ga-rail__promo">
              <p className="ga-rail__promo-title">
                <Sparkle size={14} weight="fill" style={{ color: "var(--ga-accent)" }} aria-hidden />
                Walk-through audit
              </p>
              <p className="ga-rail__promo-body">
                Derived from documents. A meter narrows the bands from
                &plusmn;15% to &plusmn;2%.
              </p>
              <Button size="sm" variant="stroke">Connect a meter</Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function Group({
  group, collapsed, onNavigate,
}: { group: NavGroup; collapsed: boolean; onNavigate?: () => void }) {
  return (
    <div className="ga-rail__group">
      {collapsed ? (
        <span className="ga-rail__divider" aria-hidden><span /></span>
      ) : (
        <p className="ga-rail__heading">{group.heading}</p>
      )}
      {group.items.map((item) => (
        <Row key={item.to + item.label} item={item} collapsed={collapsed} onNavigate={onNavigate} />
      ))}
    </div>
  );
}

function Row({
  item, collapsed, onNavigate,
}: { item: NavItem; collapsed: boolean; onNavigate?: () => void }) {
  const Ico = item.icon;
  return (
    <NavLink
      to={item.to}
      /* Exact match on every row. Without it `/new` also matches `/new/app`
         and two rows light up — NavLink prefix-matches by default. */
      end
      onClick={onNavigate}
      className="ga-rail__row"
      title={collapsed ? item.label : undefined}
    >
      {({ isActive }) => (
        <>
          {isActive && !collapsed && <span className="ga-rail__rail" aria-hidden />}
          <Ico size={16} weight={isActive ? "fill" : "regular"} aria-hidden />
          {!collapsed && (
            <>
              <span className="ga-rail__label">{item.label}</span>
              {!item.ready && <span className="ga-rail__soon">soon</span>}
            </>
          )}
        </>
      )}
    </NavLink>
  );
}

/** Mobile: the same rail, in a sheet. Same rows, same order. */
export function RailSheet({ onClose }: { onClose: () => void }) {
  return (
    <div className="ga-sheet" role="dialog" aria-modal="true" aria-label="Sections">
      <Rail collapsed={false} onNavigate={onClose} />
      <button className="ga-sheet__veil" onClick={onClose} aria-label="Close navigation" />
    </div>
  );
}

export function Burger({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="ga-iconbtn ga-burger" onClick={onClick} aria-label="Open navigation">
      <List size={18} aria-hidden />
    </button>
  );
}
