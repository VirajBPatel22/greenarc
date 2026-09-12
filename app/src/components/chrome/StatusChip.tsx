import { cn } from "@/lib/utils";
import type { UnitStatus } from "@/data/plant";

const DOT: Record<UnitStatus, string> = {
  Running: "bg-success",
  Warning: "bg-warning",
  Unmeasured: "",
};

/**
 * Figma machine-card status chip: 6px marker, label always visible.
 * Unmeasured uses a hollow ring. `on="brand"` sits on the blue header;
 * `on="paper"` is the same chip with a hairline so it reads on white.
 */
export function StatusChip({
  status, on = "brand", className,
}: { status: UnitStatus; on?: "brand" | "paper"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5",
        "text-[11px] font-medium leading-none text-black",
        on === "brand" ? "bg-white" : "border border-neutral-300 bg-white",
        className,
      )}
    >
      {status === "Unmeasured" ? (
        <span className="size-1.5 rounded-full border border-neutral-500 bg-transparent" aria-hidden />
      ) : (
        <span className={cn("size-1.5 rounded-full", DOT[status])} aria-hidden />
      )}
      {status}
    </span>
  );
}
