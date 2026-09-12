import { useMemo, useState } from "react";
import {
  ArrowUp, ArrowUpRight, DownloadSimple, File, FileText, Funnel, List, MagnifyingGlass, SquaresFour,
} from "@phosphor-icons/react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

import { useAssessment } from "@/api/assessment";
import { current } from "@/data/assessment";
import type { PlantUnit } from "@/data/plant";

type Doc = {
  id: string;
  name: string;
  group: string;
  modified: string;
  size: string;
  body: string;
};

interface DocumentsPaneProps {
  unit: PlantUnit;
}

export function DocumentsPane({ unit }: DocumentsPaneProps) {
  const a = useAssessment();
  const docs = useMemo(() => docsFor(unit), [unit, a]);
  const GROUP_ORDER = [
    "Technical & Operation Documents",
    "Safety & Compliance",
    "Regulatory & Legal Documents",
    "Vendor & Procurement",
  ];
  const groups = GROUP_ORDER.filter((g) => docs.some((d) => d.group === g));
  const [view, setView] = useState<"list" | "grid">("list");
  const [filter, setFilter] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"name" | "group">("name");
  const [picked, setPicked] = useState<Set<string>>(new Set());

  const shown = docs
    .filter((d) => filter === "All" || d.group === filter)
    .filter((d) => d.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : a.group.localeCompare(b.group)));

  const toggle = (id: string) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const download = (doc: Doc) => {
    const blob = new Blob([doc.body], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = doc.name.replace(/\.pdf$/i, ".txt");
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const exportAll = () => {
    const pack = shown.filter((d) => picked.size === 0 || picked.has(d.id));
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${unit.label}-citations.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div>
      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        {groups.map((g) => {
          const n = docs.filter((d) => d.group === g).length;
          return (
            <button
              key={g}
              type="button"
              onClick={() => setFilter((cur) => cur === g ? "All" : g)}
              className={`rounded-xl border p-4 text-left ${filter === g ? "border-brand-400 bg-brand-50" : "border-neutral-300 bg-neutral-100"}`}
            >
              <div className="mb-6 flex items-start justify-between">
                <File size={22} className="text-brand-600" />
                <ArrowUpRight size={16} className="text-neutral-500" />
              </div>
              <p className="text-[14px] font-medium text-black">{g}</p>
              <p className="text-[18px] font-medium text-brand-600">{n}</p>
            </button>
          );
        })}
      </div>

      <div className="fig-card p-4">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button type="button" className="inline-flex h-12 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 text-[14px]">
                <Funnel size={16} />
                {filter}
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content className="z-50 rounded-xl border border-neutral-300 bg-white p-1 shadow-xl">
                {["All", ...groups].map((g) => (
                  <DropdownMenu.Item key={g} className="cursor-pointer rounded-lg px-3 py-2 text-[14px] outline-none hover:bg-neutral-50" onSelect={() => setFilter(g)}>
                    {g}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
          <div className="relative min-w-[180px] flex-1">
            <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search citations..."
              className="h-12 w-full rounded-xl border border-neutral-300 bg-white pl-9 pr-3 text-[14px] outline-none"
            />
          </div>
          <button type="button" onClick={() => setSort((s) => s === "name" ? "group" : "name")} className="inline-flex h-12 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 text-[14px]">
            <ArrowUp size={16} />
            Sort
          </button>
          <div className="flex rounded-xl border border-neutral-300 p-1">
            <button type="button" onClick={() => setView("list")} className={`grid size-10 place-items-center rounded-lg ${view === "list" ? "bg-white shadow-sm" : ""}`} aria-label="List">
              <List size={18} />
            </button>
            <button type="button" onClick={() => setView("grid")} className={`grid size-10 place-items-center rounded-lg ${view === "grid" ? "bg-white shadow-sm" : ""}`} aria-label="Grid">
              <SquaresFour size={18} />
            </button>
          </div>
          <button
            type="button"
            onClick={exportAll}
            className="inline-flex h-12 items-center gap-2 rounded-xl border-[1.5px] border-brand-400 bg-gradient-to-b from-brand-600 to-brand-400 px-4 text-[14px] font-medium text-white"
          >
            <DownloadSimple size={16} />
            Export All
          </button>
        </div>

        {groups.filter((g) => shown.some((d) => d.group === g)).map((g) => (
          <section key={g} className="mb-6 last:mb-0">
            <h4 className="mb-3 text-[18px] font-medium text-black">{g}</h4>
            {view === "list" ? (
              <table className="w-full text-left text-[14px]">
                <thead>
                  <tr className="border-b border-neutral-300 bg-neutral-100">
                    <th className="w-10 px-2 py-2 font-medium" />
                    <th className="px-2 py-2 font-medium">Name</th>
                    <th className="px-2 py-2 font-medium">Last Modified</th>
                    <th className="px-2 py-2 font-medium">File Size</th>
                    <th className="px-2 py-2 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.filter((d) => d.group === g).map((d) => (
                    <tr key={d.id} className="border-b border-neutral-200 last:border-0">
                      <td className="px-2 py-2.5">
                        <input
                          type="checkbox"
                          checked={picked.has(d.id)}
                          onChange={() => toggle(d.id)}
                          aria-label={`Select ${d.name}`}
                          className="size-4 accent-brand-600"
                        />
                      </td>
                      <td className="px-2 py-2.5">
                        <span className="inline-flex items-center gap-2 font-medium">
                          <FileText size={18} className="text-danger" />
                          {d.name}
                        </span>
                      </td>
                      <td className="px-2 text-ui-muted">{d.modified}</td>
                      <td className="px-2 text-ui-muted">{d.size}</td>
                      <td className="px-2">
                        <button type="button" onClick={() => download(d)} className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-brand-600">
                          <DownloadSimple size={14} /> Download
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {shown.filter((d) => d.group === g).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => download(d)}
                    className="rounded-xl border border-neutral-300 bg-neutral-50 p-3 text-left hover:border-brand-300"
                  >
                    <div className="mb-2 flex justify-between">
                      <FileText size={28} className="text-danger" />
                      <DownloadSimple size={16} className="text-neutral-500" />
                    </div>
                    <p className="truncate text-[12px] font-medium text-black">{d.name}</p>
                    <p className="text-[11px] text-ui-muted">{d.modified}</p>
                  </button>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

function docsFor(unit: PlantUnit): Doc[] {
  const a = current();
  const docs: Doc[] = [];
  const push = (group: string, name: string, body: string) => {
    docs.push({
      id: `${group}-${name}`,
      name: name.endsWith(".pdf") ? name : `${name}.pdf`,
      group,
      modified: "Engine output",
      size: `${Math.max(1, Math.round(body.length / 40))} kb`,
      body,
    });
  };

  a.emissions.lines.forEach((l) => {
    push("Technical & Operation Documents", l.source.replace(/\s+/g, "_"), `${l.source}\n${l.citation}\n${l.t} tCO2e`);
  });
  if (a.sec.citation) {
    push("Technical & Operation Documents", "SEC_benchmark", a.sec.citation);
  }
  unit.measures.forEach((m) => {
    const full = a.macc.find((x) => x.key === m.key);
    push("Vendor & Procurement", m.key, `${m.label}\n${m.detail}\n${full?.ceiling ?? ""}`);
  });
  a.losses.forEach((l) => {
    const cite = typeof l.evidence.citation === "string" ? l.evidence.citation : l.detail;
    push("Safety & Compliance", l.id, `${l.title}\n${cite}`);
  });
  a.bundle.eligible.forEach((s) => {
    push("Regulatory & Legal Documents", s.key, `${s.name}\n${s.authority}\n${s.requires.join("; ")}`);
  });
  return docs;
}
