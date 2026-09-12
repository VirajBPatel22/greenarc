import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  BellRinging, CaretDown, Check, Gear, MagnifyingGlass,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { assessment, fmtInt } from "@/data/assessment";
import { PAGE } from "@/design/layout";
import { Kbd } from "../ui";
import { CommandMenu } from "./CommandMenu";
import { Burger, Rail, RailSheet } from "./Rail";
import { ALL_ITEMS } from "./nav";

/**
 * The shell. Rail · header · content, from the kit's structure at our scale.
 *
 * Every control the kit draws does something: the toggle collapses, rows
 * route, ⌘K opens a real command menu, the facility control opens a menu, the
 * bell lists the ranked losses out of the engine, the gear goes to Settings.
 * A control that is drawn but dead is worse than no control — it is the
 * fastest way for a demo to fall over in front of a judge.
 */
export function AppShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [cmd, setCmd] = useState(false);

  // 256 of a 1000px window is a quarter of the screen, so the rail folds
  // itself. Below 768 it leaves the layout entirely and becomes a sheet.
  useEffect(() => {
    const fit = () => setCollapsed(window.innerWidth < PAGE.collapseBelow);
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

  // Route change closes the sheet; the menu closes itself on navigate.
  useEffect(() => { setSheet(false); }, [pathname]);

  const here = ALL_ITEMS.find((i) => i.to === pathname);

  return (
    <div className="ga-app">
      <div className="ga-rail-slot">
        <Rail collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      </div>
      {sheet && <RailSheet onClose={() => setSheet(false)} />}

      <div className="ga-main">
        <header className="ga-head">
          <Burger onClick={() => setSheet(true)} />
          <div className="ga-head__title">
            <h1 className="ga-head__h1">{here?.label ?? "GreenArc"}</h1>
            <p className="ga-head__sub">{SUBTITLE}</p>
          </div>

          <div className="ga-head__actions">
            <FacilityMenu />
            <button
              type="button"
              className="ga-omni"
              onClick={() => setCmd(true)}
              aria-label="Search and go to"
              aria-keyshortcuts="Meta+K Control+K"
            >
              <MagnifyingGlass size={16} aria-hidden />
              <span className="ga-omni__text">Search everything</span>
              <span className="ga-omni__keys" aria-hidden><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
            </button>
            <Findings />
            <button
              type="button"
              className="ga-iconbtn ga-head__gear"
              aria-label="Settings"
              onClick={() => navigate("/new/app/settings")}
            >
              <Gear size={18} aria-hidden />
            </button>
            <Account />
          </div>
        </header>

        <div className="ga-content">
          <Outlet />
        </div>
      </div>

      <CommandMenu open={cmd} onClose={() => setCmd(false)} />
    </div>
  );
}

/**
 * Never "live", "real-time" or "12s ago" the way the kit does. The assessment
 * is computed from a bill, and the header says which one.
 */
const SUBTITLE =
  `${assessment.facility.name} · from a billed ${fmtInt(assessment.closure.billedKwh)} kWh`;

function FacilityMenu() {
  const label = assessment.facility.id.replace("fac-", "FAC-").toUpperCase();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="ga-omni ga-head__facility"
          style={{ width: "auto", cursor: "pointer" }}
        >
          <span className="ga-omni__text" style={{ color: "var(--ga-ink)", fontWeight: 500 }}>
            {label}
          </span>
          <CaretDown size={14} aria-hidden />
        </button>
      </DropdownMenu.Trigger>
      <Menu width="17rem">
        <DropdownMenu.Item className="ga-cmd__opt" style={{ cursor: "default" }}>
          <Check size={16} style={{ color: "var(--ga-accent)" }} aria-hidden />
          <span>
            <span style={{ display: "block" }}>{assessment.facility.name}</span>
            <span style={{ display: "block", fontSize: "var(--ga-text-sm)", color: "var(--ga-ink-3)" }}>
              {assessment.facility.district} · {assessment.facility.contractDemandKva} kVA contract
            </span>
          </span>
        </DropdownMenu.Item>
        <Hint>A second facility needs its own bill and asset list</Hint>
      </Menu>
    </DropdownMenu.Root>
  );
}

/** The ranked losses, straight out of the engine. Not a decorative badge. */
function Findings() {
  const navigate = useNavigate();
  const losses = assessment.losses.slice(0, 4);
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" className="ga-iconbtn" aria-label={`Findings (${losses.length})`}>
          <BellRinging size={18} aria-hidden />
          <span className="ga-iconbtn__dot" aria-hidden />
        </button>
      </DropdownMenu.Trigger>
      <Menu width="21rem">
        <div className="ga-cmd__group">Ranked by abatement, cost and recoverability</div>
        {losses.map((loss) => (
          <DropdownMenu.Item
            key={loss.id}
            className="ga-cmd__opt"
            style={{ display: "grid", gap: 2 }}
            onSelect={() => navigate("/new/app/actions")}
          >
            <span style={{ fontWeight: 500 }}>{loss.title}</span>
            <span style={{ fontSize: "var(--ga-text-sm)", color: "var(--ga-ink-3)" }}>
              {loss.class} · {loss.detail}
            </span>
          </DropdownMenu.Item>
        ))}
      </Menu>
    </DropdownMenu.Root>
  );
}

function Account() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="ga-iconbtn"
          aria-label="Account"
          style={{
            borderRadius: "var(--ga-radius-pill)",
            background: "var(--ga-blue-100)",
            color: "var(--ga-blue-700)",
            fontFamily: "var(--ga-font-sans)",
            fontSize: "var(--ga-text-sm)",
            fontWeight: 600,
            border: 0,
          }}
        >
          KP
        </button>
      </DropdownMenu.Trigger>
      <Menu width="13rem">
        <div style={{ padding: "var(--ga-space-2)" }}>
          <p style={{ margin: 0, fontSize: "var(--ga-text-md)" }}>Krushna Parmar</p>
          <p style={{ margin: 0, fontSize: "var(--ga-text-sm)", color: "var(--ga-ink-3)" }}>
            Energy manager
          </p>
        </div>
        <Hint>Accounts arrive with the API</Hint>
      </Menu>
    </DropdownMenu.Root>
  );
}

function Menu({ width, children }: { width: string; children: React.ReactNode }) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        sideOffset={8}
        align="end"
        collisionPadding={16}
        style={{
          width,
          zIndex: 60,
          background: "var(--ga-surface)",
          border: "1px solid var(--ga-border)",
          borderRadius: "var(--ga-radius-card)",
          boxShadow: "var(--ga-shadow-pop)",
          padding: "var(--ga-space-1)",
          fontFamily: "var(--ga-font-sans)",
          fontSize: "var(--ga-text-md)",
          color: "var(--ga-ink)",
        }}
      >
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return (
    <DropdownMenu.Item
      disabled
      className="ga-cmd__opt"
      style={{ color: "var(--ga-ink-3)", fontSize: "var(--ga-text-sm)", cursor: "default" }}
    >
      {children}
    </DropdownMenu.Item>
  );
}
