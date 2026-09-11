import { Bell, Search, Settings } from "lucide-react";

export function Topbar({ title, updated }: { title: string; updated: string }) {
  return (
    <header className="flex items-center gap-6 border-b border-neutral-300 bg-white px-8 py-4">
      <div className="min-w-0">
        <h1 className="truncate text-h4 font-bold tracking-tight text-neutral-1000">
          {title}
        </h1>
        {/* Never "live" or "12s ago". This is computed from a bill. */}
        <p className="font-body text-xs text-neutral-600">{updated}</p>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <div className="relative hidden lg:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
          <input
            placeholder="Search everything…"
            className="h-11 w-[320px] rounded-xl border border-neutral-300 bg-neutral-50 pl-9 pr-16 font-body text-sm text-neutral-800 outline-none placeholder:text-neutral-500 focus:border-brand-300 focus:bg-white"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-neutral-300 bg-white px-1.5 py-0.5 font-body text-[10px] text-neutral-600">
            ⌘K
          </kbd>
        </div>
        <button className="relative grid size-11 place-items-center rounded-xl border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50">
          <Bell className="size-[18px]" strokeWidth={1.8} />
          <span className="absolute right-3 top-3 size-1.5 rounded-pill bg-danger" />
        </button>
        <button className="grid size-11 place-items-center rounded-xl border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50">
          <Settings className="size-[18px]" strokeWidth={1.8} />
        </button>
        <div className="grid size-11 place-items-center rounded-pill bg-brand-100 text-sm font-semibold text-brand-600">
          KP
        </div>
      </div>
    </header>
  );
}
