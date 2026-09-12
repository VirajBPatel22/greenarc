import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { CaretDown } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

interface Option {
  id: string;
  label: string;
  hint?: string;
}

interface FigSelectProps {
  value: string;
  options: Option[];
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
  align?: "start" | "end";
}

export function FigSelect({
  value, options, onChange, ariaLabel, className, align = "start",
}: FigSelectProps) {
  const current = options.find((o) => o.id === value)?.label ?? value;
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          className={cn(
            "inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3 text-[14px] font-medium text-black hover:bg-neutral-50",
            className,
          )}
        >
          {current}
          <CaretDown size={16} className="text-neutral-700" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align={align}
          sideOffset={6}
          className="z-50 min-w-[160px] overflow-hidden rounded-xl border border-neutral-300 bg-white p-1 shadow-xl"
        >
          {options.map((o) => (
            <DropdownMenu.Item
              key={o.id}
              className={cn(
                "cursor-pointer rounded-lg px-3 py-2 text-[14px] outline-none hover:bg-neutral-50",
                o.id === value ? "font-medium text-brand-600" : "text-black",
              )}
              onSelect={() => onChange(o.id)}
            >
              <span className="block">{o.label}</span>
              {o.hint && <span className="block text-[12px] text-ui-muted">{o.hint}</span>}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
