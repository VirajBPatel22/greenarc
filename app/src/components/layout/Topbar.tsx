import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  BellRinging, CaretDown, Check, CloudSlash, Command, Gear, List, MagnifyingGlass, User,
} from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import { useAssessment, useSource } from "@/api/assessment";
import { useProfile } from "@/api/workspace";
import { fmtInt, fmtT } from "@/data/assessment";
import { clearSession, loadSession } from "@/data/session";
import { initialsOf } from "@/data/workspace";
import { useNotifications } from "@/data/notifications";

interface TopbarProps {
  onOpenNav?: () => void;
  onOpenSearch?: () => void;
  title?: string;
  subtitle?: string;
}

export function Topbar({
  onOpenNav, onOpenSearch, title, subtitle,
}: TopbarProps) {
  const navigate = useNavigate();
  const a = useAssessment();
  const facility = a.facility.id.replace("fac-", "FAC-").toUpperCase();

  return (
    <header className="relative z-40 flex min-h-16 items-center gap-3 bg-ui-page px-4 py-2 sm:px-6 xl:px-8">
      <div className="flex min-w-0 items-center gap-2">
        {onOpenNav && (
          <button type="button" onClick={onOpenNav} aria-label="Open navigation" className="fig-iconbtn-sm">
            <List size={18} />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-[18px] font-medium leading-[1.4] text-black">
            {title ?? "Facility Overview"}
          </h1>
          <p className="truncate text-[12px] leading-[1.5] text-ui-muted">
            {subtitle ?? `Engine assessment · billed ${fmtInt(a.closure.billedKwh)} kWh`}
          </p>
        </div>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <SourcePill />
        <FacilityChip label={facility} />

        <button
          type="button"
          onClick={onOpenSearch}
          className="relative hidden h-10 w-[220px] items-center rounded-xl border border-neutral-300 bg-white pl-9 pr-12 text-left text-[13px] text-ui-muted xl:flex xl:w-[260px]"
          aria-label="Search everything"
          aria-keyshortcuts="Meta+K Control+K"
        >
          <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-700" />
          Search Everything ...
          <span className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
            <kbd className="grid size-5 place-items-center rounded border border-neutral-300 bg-neutral-50 text-neutral-700">
              <Command size={10} />
            </kbd>
            <kbd className="grid size-5 place-items-center rounded border border-neutral-300 bg-neutral-50 text-[10px] font-medium text-neutral-700">
              K
            </kbd>
          </span>
        </button>
        <button type="button" className="fig-iconbtn-sm xl:hidden" onClick={onOpenSearch} aria-label="Search">
          <MagnifyingGlass size={18} />
        </button>

        <Findings />

        <button
          type="button"
          className="fig-iconbtn-sm hidden sm:grid"
          aria-label="Settings"
          onClick={() => navigate("/settings")}
        >
          <Gear size={18} />
        </button>

        <Account />
      </div>
    </header>
  );
}

/**
 * The only place the word "live" may appear, because here it is true. Nothing
 * when the store is live; a grey pill when the screen is the offline snapshot.
 */
function SourcePill() {
  const source = useSource();
  if (source === "live") return null;
  return (
    <span
      className="hidden h-10 items-center gap-1.5 rounded-xl border border-neutral-300 bg-neutral-50 px-3 text-[12px] font-medium text-neutral-700 md:inline-flex"
      title={source === "booting" ? "Connecting to the backend" : "Backend unreachable; showing the last snapshot"}
    >
      <CloudSlash size={14} />
      {source === "booting" ? "connecting…" : "offline snapshot"}
    </span>
  );
}

function FacilityChip({ label }: { label: string }) {
  const a = useAssessment();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="hidden h-10 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3 text-[14px] font-medium text-black xl:flex"
        >
          {label}
          <CaretDown size={16} className="text-neutral-700" />
        </button>
      </DropdownMenu.Trigger>
      <Menu>
        <div className="flex items-start gap-2 px-3 py-2">
          <Check size={16} className="mt-0.5 text-brand-600" />
          <div>
            <p className="text-[14px] font-medium text-black">{a.facility.name}</p>
            <p className="text-[12px] text-ui-muted">
              {a.facility.district} · {a.facility.contractDemandKva} kVA
            </p>
          </div>
        </div>
      </Menu>
    </DropdownMenu.Root>
  );
}

function Findings() {
  const navigate = useNavigate();
  const notifs = useNotifications();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" className="fig-iconbtn-sm relative" aria-label="Findings">
          <BellRinging size={18} />
          {notifs.length > 0 && (
            <span className="absolute right-2 top-2 size-2 rounded-full bg-danger" />
          )}
        </button>
      </DropdownMenu.Trigger>
      <Menu width="21rem">
        <p className="px-3 pb-1 pt-2 text-[12px] font-medium text-neutral-500">Ranked findings</p>
        {notifs.map((n) => (
          <DropdownMenu.Item
            key={n.id}
            className="cursor-pointer rounded-lg px-3 py-2 outline-none hover:bg-neutral-50"
            onSelect={() => navigate(n.href)}
          >
            <p className="text-[13px] font-medium text-black">{n.title}</p>
            <p className="text-[12px] text-ui-muted">{n.detail}</p>
          </DropdownMenu.Item>
        ))}
        {notifs.length === 0 && (
          <p className="px-3 py-2 text-[12px] text-ui-muted">No active alerts</p>
        )}
      </Menu>
    </DropdownMenu.Root>
  );
}

function Account() {
  const navigate = useNavigate();
  const profile = useProfile();
  const initials = initialsOf(profile);

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="grid size-10 place-items-center overflow-hidden rounded-full bg-[#C6EDE5] text-[12px] font-semibold text-success-700"
          aria-label="Account"
        >
          {profile.photo ? (
            <img src={profile.photo} alt="" className="size-full object-cover" />
          ) : initials}
        </button>
      </DropdownMenu.Trigger>
      <Menu width="14rem">
        <div className="flex items-center gap-3 px-3 py-3">
          <span className="grid size-10 place-items-center overflow-hidden rounded-full bg-[#C6EDE5] text-success-700">
            {profile.photo ? (
              <img src={profile.photo} alt="" className="size-full object-cover" />
            ) : <User size={18} />}
          </span>
          <div>
            <p className="text-[14px] font-medium text-black">{profile.firstName} {profile.lastName}</p>
            <p className="text-[12px] text-ui-muted">{profile.access}</p>
          </div>
        </div>
        <DropdownMenu.Item
          className="cursor-pointer rounded-lg px-3 py-2 text-[14px] outline-none hover:bg-neutral-50"
          onSelect={() => navigate("/settings")}
        >
          Settings
        </DropdownMenu.Item>
        <DropdownMenu.Item
          className="cursor-pointer rounded-lg px-3 py-2 text-[14px] outline-none hover:bg-neutral-50"
          onSelect={() => navigate("/help")}
        >
          Help
        </DropdownMenu.Item>
        {loadSession() && (
          <DropdownMenu.Item
            className="cursor-pointer rounded-lg px-3 py-2 text-[14px] text-danger outline-none hover:bg-neutral-50"
            onSelect={() => { clearSession(); navigate("/welcome"); }}
          >
            Sign out
          </DropdownMenu.Item>
        )}
      </Menu>
    </DropdownMenu.Root>
  );
}

function Menu({ width = "17rem", children }: { width?: string; children: React.ReactNode }) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        sideOffset={8}
        align="end"
        style={{ width }}
        className="z-50 overflow-hidden rounded-xl border border-neutral-300 bg-white p-1 shadow-xl"
      >
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
}
