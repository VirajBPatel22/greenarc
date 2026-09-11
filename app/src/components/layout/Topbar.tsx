import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  BellRinging, CaretDown, Check, Command, Gear, MagnifyingGlass,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { assessment } from "@/data/assessment";

/**
 * Reproduced from Figma node `20165:34892` ("profile"), 1140x52.
 *
 * ```
 * profile   1140x52   row, space-between, centre
 *   text     231x52   column gap 6
 *     title  18/25 500  #000000
 *     sub    14/22 400  #666D80
 *   side bar 628x48   row gap 12, centre
 *     facility 128x48  #F4F7FF  r12  1px #DFE1E7   pad 8/12  gap 12
 *     search   308x48  #FFFFFF  r12  1px #DFE1E7   pad 12    gap 8
 *       glass 20 · input 14/22 #6F6F6F · hint 54x24 (two 24x24 r4 #F8FAFB)
 *     bell     48x48  #FFFFFF  r12  1px #DFE1E7   dot 8x8 #DF1C41
 *     gear     48x48  #FFFFFF  r12  1px #DFE1E7
 *     avatar   48x48  round
 * ```
 *
 * 128 + 12 + 308 + 12 + 48 + 12 + 48 + 12 + 48 = 628, which is the check.
 *
 * The subtitle never says "live", "real-time" or "12s ago" the way the source
 * kit does. This screen is computed from a bill, and the header says so.
 */
export function Topbar({ title, sub }: { title: string; sub: string }) {
  const navigate = useNavigate();
  const search = useRef<HTMLInputElement>(null);

  // The hint in the field is only honest if the shortcut works.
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
    <header className="flex h-[52px] shrink-0 items-center justify-between gap-5">
      {/* 231 wide in the file, and the frame is what fixes it — the two lines
          fill that width rather than hugging their text. Allowed to shrink so a
          narrow window compresses instead of overflowing. */}
      <div className="flex w-[231px] min-w-0 shrink flex-col gap-1.5">
        <h1 className="truncate text-[18px] font-medium leading-[25px] text-black">
          {title}
        </h1>
        <p className="truncate text-[14px] font-normal leading-[22px] text-[#666D80]">
          {sub}
        </p>
      </div>

      <div className="flex h-12 min-w-0 items-center gap-3">
        <FacilityPicker />
        <SearchField inputRef={search} />

        <Popover
          label="Findings"
          trigger={
            <>
              <BellRinging size={20} className="text-black" />
              <span className="absolute right-[10px] top-[10px] h-2 w-2 rounded-full bg-[#DF1C41]" />
            </>
          }
        >
          <p className="px-1 pb-2 text-[12px] text-[#6F6F6F]">
            Ranked by abatement, cost and how much of it is recoverable.
          </p>
          {assessment.losses.slice(0, 4).map((loss) => (
            <DropdownMenu.Item
              key={loss.id}
              onSelect={() => navigate("/actions")}
              className="cursor-pointer rounded-lg px-2 py-2 outline-none data-[highlighted]:bg-[#F6F8FA]"
            >
              <p className="text-[13px] leading-[18px] text-black">{loss.title}</p>
              <p className="mt-0.5 text-[12px] leading-[17px] text-[#6F6F6F]">
                {loss.class} &middot; {loss.detail}
              </p>
            </DropdownMenu.Item>
          ))}
        </Popover>

        <IconButton label="Settings" onClick={() => navigate("/settings")}>
          <Gear size={24} className="text-black" />
        </IconButton>

        <AccountMenu />
      </div>
    </header>
  );
}

/** 128x48, `#F4F7FF`, radius 12, 1px `#DFE1E7`, padding 8/12, gap 12. */
function FacilityPicker() {
  const label = assessment.facility.id.replace("fac-", "FAC-").toUpperCase();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className="flex h-12 w-32 shrink-0 items-center justify-center gap-3 rounded-xl border border-[#DFE1E7] bg-[#F4F7FF] px-3 outline-none transition-colors hover:bg-[#E9F0FF] focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
      >
        <span className="text-[16px] font-medium leading-[26px] tracking-[-0.32px] text-black">
          {label}
        </span>
        <CaretDown size={20} className="text-black" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          sideOffset={8} align="end"
          className="z-50 min-w-[260px] rounded-xl border border-[#DFE1E7] bg-white p-1 text-[14px] shadow-lg"
        >
          <DropdownMenu.Item
            className="flex cursor-default items-start gap-2 rounded-lg px-2 py-2 outline-none data-[highlighted]:bg-[#F6F8FA]"
          >
            <Check size={16} className="mt-1 shrink-0 text-[#2B6BE2]" />
            <span>
              <span className="block text-black">{assessment.facility.name}</span>
              <span className="block text-[12px] text-[#6F6F6F]">
                {assessment.facility.district} &middot;{" "}
                {assessment.facility.contractDemandKva} kVA contract demand
              </span>
            </span>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 h-px bg-[#ECEFF3]" />
          <DropdownMenu.Item
            disabled
            className="rounded-lg px-2 py-2 text-[13px] text-[#A4ACB9] outline-none"
          >
            Adding a second facility needs its bill and asset list
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/** 308x48, white, radius 12, 1px `#DFE1E7`, padding 12, gap 8. */
function SearchField({ inputRef }: { inputRef: React.RefObject<HTMLInputElement | null> }) {
  return (
    <label className="flex h-12 w-[308px] min-w-[120px] shrink items-center gap-2 rounded-xl border border-[#DFE1E7] bg-white px-3 focus-within:border-[#2B6BE2]">
      <MagnifyingGlass size={20} className="shrink-0 text-black" />
      <input
        ref={inputRef}
        type="search"
        placeholder="Search Everything ..."
        onKeyDown={(e) => e.key === "Escape" && e.currentTarget.blur()}
        className="min-w-0 flex-1 bg-transparent text-[14px] font-normal leading-[22px] text-black outline-none placeholder:text-[#6F6F6F] [&::-webkit-search-cancel-button]:appearance-none"
      />
      <span aria-hidden className="hidden shrink-0 items-center gap-1.5 min-[380px]:flex">
        <Key><Command size={18} className="text-[#6F6F6F]" /></Key>
        <Key>
          <span className="text-[14px] font-medium leading-[17px] tracking-[0.28px] text-[#6F6F6F]">
            K
          </span>
        </Key>
      </span>
    </label>
  );
}

/** 24x24, radius 4, `#F8FAFB`, 1px `#DFE1E7`. */
function Key({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-6 w-6 items-center justify-center rounded border border-[#DFE1E7] bg-[#F8FAFB]">
      {children}
    </span>
  );
}

/** 48x48, white, radius 12, 1px `#DFE1E7`. */
function IconButton({
  label, onClick, children,
}: { label: string; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button" aria-label={label} onClick={onClick}
      className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#DFE1E7] bg-white outline-none transition-colors hover:bg-[#F6F8FA] focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
    >
      {children}
    </button>
  );
}

function Popover({
  label, trigger, children,
}: { label: string; trigger: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen}>
      <DropdownMenu.Trigger asChild>
        <button
          type="button" aria-label={label}
          className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#DFE1E7] bg-white outline-none transition-colors hover:bg-[#F6F8FA] focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
        >
          {trigger}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          sideOffset={8} align="end"
          className="z-50 w-[340px] rounded-xl border border-[#DFE1E7] bg-white p-2 shadow-lg"
        >
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/** 48x48, fully round. */
function AccountMenu() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label="Account"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#C6EDE5] text-[15px] font-semibold text-[#0F5F52] outline-none focus-visible:ring-2 focus-visible:ring-[#2B6BE2]"
      >
        KP
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          sideOffset={8} align="end"
          className="z-50 min-w-[220px] rounded-xl border border-[#DFE1E7] bg-white p-1 text-[14px] shadow-lg"
        >
          <div className="px-2 py-2">
            <p className="text-black">Krushna Parmar</p>
            <p className="text-[12px] text-[#6F6F6F]">Energy manager</p>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-[#ECEFF3]" />
          <DropdownMenu.Item
            disabled
            className="rounded-lg px-2 py-2 text-[13px] text-[#A4ACB9] outline-none"
          >
            Accounts arrive with the API
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
