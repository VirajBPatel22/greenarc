import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  BellRinging, CaretDown, Check, Command, Gear, MagnifyingGlass,
} from "@phosphor-icons/react";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { assessment } from "@/data/assessment";
import { TOPBAR } from "@/design/layout";

/**
 * Page header. The source is Figma node `20165:34892` ("profile"), and the
 * layer names below are its names.
 *
 * ```
 * profile      title block  ·  controls        36 tall
 *   text       title 16/20 600 · sub 13/16
 *   side bar   facility · search · bell · gear · avatar,  8 apart
 * ```
 *
 * Controls are 36 — shadcn's `Button` default, `h-9` — not the source's 48. At
 * 48 they fill a 52px bar edge to edge and the header reads as a toolbar
 * instead of a page heading.
 *
 * The bar, the title block and every control are all 36. That is not tidiness
 * for its own sake: two children of unequal height centred in a bar each land
 * at `(H - h) / 2`, so mixing heights puts one of them half a step off the
 * grid no matter what the bar height is.
 *
 * The subtitle never says "live", "real-time" or "12s ago" the way the source
 * does. This screen is computed from a bill, and the header says so.
 */
export function Topbar({ title, sub }: { title: string; sub: string }) {
  const navigate = useNavigate();
  const search = useRef<HTMLInputElement>(null);

  // The hint drawn in the field is only honest if the shortcut works.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      style={{ minHeight: TOPBAR.height, gap: 20 }}
      className="flex shrink-0 items-center justify-between"
    >
      <div className="flex min-w-0 flex-col">
        <h1 className="truncate text-[16px] font-semibold leading-5 tracking-[-0.01em] text-[#0D0D12]">
          {title}
        </h1>
        <p className="truncate text-[13px] leading-4 text-[#8A9099]">{sub}</p>
      </div>

      <div
        style={{ height: TOPBAR.controlHeight, gap: TOPBAR.controlGap }}
        className="flex min-w-0 items-center"
      >
        <FacilityPicker />
        <SearchField inputRef={search} />

        <Findings onOpen={() => navigate("/actions")} />

        <IconButton label="Settings" onClick={() => navigate("/settings")}>
          <Gear size={TOPBAR.iconSize} />
        </IconButton>

        <AccountMenu />
      </div>
    </header>
  );
}

function FacilityPicker() {
  const label = assessment.facility.id.replace("fac-", "FAC-").toUpperCase();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        style={{ height: TOPBAR.controlHeight, borderRadius: TOPBAR.controlRadius }}
        className="flex shrink-0 items-center gap-1.5 border border-[#DFE1E7] bg-white px-2.5 text-[13px] font-medium leading-5 text-[#0D0D12] outline-none transition-colors hover:bg-[#F6F8FA] focus-visible:ring-2 focus-visible:ring-[#2B6BE2] data-[state=open]:bg-[#F6F8FA]"
      >
        {label}
        <CaretDown size={14} className="text-[#8A9099]" />
      </DropdownMenu.Trigger>
      <Menu className="min-w-[268px]">
        <DropdownMenu.Item className="flex cursor-default items-start gap-2 rounded-lg px-2 py-2 outline-none data-[highlighted]:bg-[#F6F8FA]">
          <Check size={16} className="mt-0.5 shrink-0 text-[#2B6BE2]" />
          <span>
            <span className="block text-[14px] leading-5 text-[#0D0D12]">
              {assessment.facility.name}
            </span>
            <span className="block text-[12px] leading-[18px] text-[#6F6F6F]">
              {assessment.facility.district} &middot;{" "}
              {assessment.facility.contractDemandKva} kVA contract demand
            </span>
          </span>
        </DropdownMenu.Item>
        <Separator />
        <Hint>Adding a second facility needs its bill and asset list</Hint>
      </Menu>
    </DropdownMenu.Root>
  );
}

function SearchField({
  inputRef,
}: { inputRef: React.RefObject<HTMLInputElement | null> }) {
  return (
    <label
      style={{
        height: TOPBAR.controlHeight,
        borderRadius: TOPBAR.controlRadius,
        width: TOPBAR.searchWidth,
        minWidth: TOPBAR.searchMinWidth,
      }}
      className="flex shrink items-center gap-2 border border-[#DFE1E7] bg-white px-2.5 transition-colors focus-within:border-[#2B6BE2]"
    >
      <MagnifyingGlass size={TOPBAR.iconSize} className="shrink-0 text-[#6F6F6F]" />
      <input
        ref={inputRef}
        type="search"
        placeholder="Search everything"
        onKeyDown={(e) => e.key === "Escape" && e.currentTarget.blur()}
        className="min-w-0 flex-1 bg-transparent text-[13px] leading-5 text-[#0D0D12] outline-none placeholder:text-[#8A9099] [&::-webkit-search-cancel-button]:appearance-none"
      />
      <kbd
        aria-hidden
        className="hidden shrink-0 items-center gap-1 font-sans min-[420px]:flex"
      >
        <Key><Command size={11} /></Key>
        <Key>K</Key>
      </kbd>
    </label>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-5 min-w-5 items-center justify-center rounded border border-[#DFE1E7] bg-[#F8FAFB] px-1 text-[11px] font-medium leading-none text-[#6F6F6F]">
      {children}
    </span>
  );
}

function IconButton({
  label, onClick, children,
}: { label: string; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button" aria-label={label} onClick={onClick}
      style={{
        height: TOPBAR.controlHeight, width: TOPBAR.controlHeight,
        borderRadius: TOPBAR.controlRadius,
      }}
      className="relative flex shrink-0 items-center justify-center border border-[#DFE1E7] bg-white text-[#43485A] outline-none transition-colors hover:bg-[#F6F8FA] hover:text-[#0D0D12] focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
    >
      {children}
    </button>
  );
}

/** The ranked losses out of the engine, not a decorative badge. */
function Findings({ onOpen }: { onOpen: () => void }) {
  const losses = assessment.losses.slice(0, 4);
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={`Findings (${losses.length})`}
          style={{
            height: TOPBAR.controlHeight, width: TOPBAR.controlHeight,
            borderRadius: TOPBAR.controlRadius,
          }}
          className="relative flex shrink-0 items-center justify-center border border-[#DFE1E7] bg-white text-[#43485A] outline-none transition-colors hover:bg-[#F6F8FA] hover:text-[#0D0D12] focus-visible:ring-2 focus-visible:ring-[#2B6BE2] data-[state=open]:bg-[#F6F8FA]"
        >
          <BellRinging size={TOPBAR.iconSize} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#DF1C41] ring-2 ring-white" />
        </button>
      </DropdownMenu.Trigger>
      <Menu className="w-[340px]">
        <p className="px-2 pb-1 pt-1 text-[12px] leading-4 text-[#8A9099]">
          Ranked by abatement, cost and how much is recoverable
        </p>
        {losses.map((loss) => (
          <DropdownMenu.Item
            key={loss.id}
            onSelect={onOpen}
            className="cursor-pointer rounded-lg px-2 py-2 outline-none data-[highlighted]:bg-[#F6F8FA]"
          >
            <p className="text-[13px] font-medium leading-[18px] text-[#0D0D12]">
              {loss.title}
            </p>
            <p className="mt-0.5 text-[12px] leading-[17px] text-[#6F6F6F]">
              {loss.class} &middot; {loss.detail}
            </p>
          </DropdownMenu.Item>
        ))}
      </Menu>
    </DropdownMenu.Root>
  );
}

function AccountMenu() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label="Account"
        style={{ height: TOPBAR.avatarSize, width: TOPBAR.avatarSize }}
        className="flex shrink-0 items-center justify-center rounded-full bg-[#C6EDE5] text-[12px] font-semibold text-[#0F5F52] outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
      >
        KP
      </DropdownMenu.Trigger>
      <Menu className="min-w-[220px]">
        <div className="px-2 py-2">
          <p className="text-[14px] leading-5 text-[#0D0D12]">Krushna Parmar</p>
          <p className="text-[12px] leading-[18px] text-[#6F6F6F]">Energy manager</p>
        </div>
        <Separator />
        <Hint>Accounts arrive with the API</Hint>
      </Menu>
    </DropdownMenu.Root>
  );
}

// --- menu chrome, shared by all three -------------------------------------

function Menu({
  className, children,
}: { className?: string; children: React.ReactNode }) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        sideOffset={8} align="end" collisionPadding={16}
        className={
          "z-50 rounded-xl border border-[#DFE1E7] bg-white p-1 shadow-[0_12px_32px_-8px_rgba(13,13,18,0.16)] " +
          (className ?? "")
        }
      >
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
}

function Separator() {
  return <DropdownMenu.Separator className="my-1 h-px bg-[#ECEFF3]" />;
}

function Hint({ children }: { children: React.ReactNode }) {
  return (
    <DropdownMenu.Item
      disabled
      className="rounded-lg px-2 py-2 text-[12px] leading-[18px] text-[#A4ACB9] outline-none"
    >
      {children}
    </DropdownMenu.Item>
  );
}
