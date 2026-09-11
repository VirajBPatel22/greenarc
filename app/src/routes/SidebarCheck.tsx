import { useLayoutEffect, useRef, useState } from "react";

import { Sidebar } from "@/components/layout/Sidebar";

/**
 * Acceptance test for one component: the sidebar, Figma node `20165:42879`.
 *
 * Four views, and a component is not done until all four pass.
 *
 * - **side** — built and source next to each other, both at 1:1.
 * - **overlay** — the render at 50% over the build. Drift shows up as doubled
 *   edges, which is the fastest way to see a two-pixel error.
 * - **wipe** — a slider through the same stack.
 * - **measure** — every box measured out of the live DOM and differenced
 *   against the values in the file. This is the one that cannot be argued with.
 *
 * The build carries the source kit's own labels here, so the comparison
 * measures geometry and type rather than our renaming.
 */
export default function SidebarCheck() {
  const [mode, setMode] = useState<Mode>("side");
  const [x, setX] = useState(50);

  return (
    <div className="min-h-screen bg-neutral-100 p-6 font-sans">
      <div className="mb-4 flex items-center gap-4">
        <div className="flex gap-1 rounded-lg bg-white p-1">
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={
                "rounded-md px-3 py-1.5 text-[13px] " +
                (mode === m ? "bg-[#2B6BE2] text-white" : "text-neutral-600")
              }
            >
              {m}
            </button>
          ))}
        </div>
        {mode === "wipe" && (
          <input
            type="range" min={0} max={100} value={x}
            onChange={(e) => setX(+e.target.value)}
            className="w-64"
          />
        )}
        <p className="text-[13px] text-neutral-500">
          Figma node 20165:42879 &middot; 261&times;1024
        </p>
      </div>

      {mode === "measure" ? (
        <Measure />
      ) : mode === "side" ? (
        <div className="flex gap-6">
          <Frame label="built"><Built /></Frame>
          <Frame label="figma"><Render /></Frame>
        </div>
      ) : (
        <Frame label={mode}>
          <div className="relative h-[1024px] w-[261px]">
            <Built />
            <div
              className="absolute inset-0"
              style={
                mode === "overlay"
                  ? { opacity: 0.5 }
                  : { clipPath: `inset(0 0 0 ${x}%)` }
              }
            >
              <Render />
            </div>
          </div>
        </Frame>
      )}
    </div>
  );
}

const MODES = ["side", "overlay", "wipe", "measure"] as const;
type Mode = (typeof MODES)[number];

/** The Dashboard row is forced active, as it is in the source render. */
function Built() {
  return <Sidebar labels="kit" activePath="/" />;
}

function Frame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-[12px] uppercase tracking-wide text-neutral-500">{label}</p>
      <div className="h-[1024px] w-[261px] overflow-hidden ring-1 ring-neutral-300">
        {children}
      </div>
    </div>
  );
}

/** The Figma render, cropped to the sidebar. The export is 1440 wide at 1:1. */
function Render() {
  return (
    <div
      className="h-[1024px] w-[261px] bg-white"
      style={{
        backgroundImage: "url(/figma/dashboard.png)",
        backgroundSize: "1440px 1024px",
        backgroundPosition: "0 0",
        backgroundRepeat: "no-repeat",
      }}
    />
  );
}

// ---------------------------------------------------------------------------
// measure
// ---------------------------------------------------------------------------

type Box = [x: number, y: number, w: number, h: number];

/**
 * Every box in Figma node 20165:42879, as `x, y, w, h` relative to the sidebar
 * frame. Read from the file with the REST API; not one of these is an estimate.
 *
 * The row heights really do run 40, 40, 36, 38, 36, 36, 36, 36 — the source is
 * inconsistent, and since the rows stack with a 12px gap, every row below a
 * taller one sits lower because of it. Reproducing the screen means
 * reproducing that.
 */
const FIGMA: Array<[string, Box]> = [
  ["sidebar",              [0, 0, 261, 1024]],
  ["heading",              [12, 16, 237, 36]],
  ["label Overview",       [12, 84, 237, 26]],
  ["row Dashboard",        [12, 122, 237, 40]],
  ["row Real Time Data",   [12, 174, 237, 40]],
  ["row Historical Data",  [12, 226, 237, 36]],
  ["label Compressor Mgmt",[12, 286, 237, 26]],
  ["row Compressor",       [12, 324, 237, 38]],
  ["row AI Recommend",     [12, 374, 237, 36]],
  ["row Maintenance",      [12, 422, 237, 36]],
  ["label Reports",        [12, 482, 237, 26]],
  ["row Generate Report",  [12, 520, 237, 36]],
  ["upgrade card",         [12, 576, 236, 180]],
  ["label Others",         [12, 776, 237, 26]],
  ["row Setting",          [12, 814, 237, 36]],
  ["row Help",             [12, 862, 237, 36]],
];

/** A box is a pass at one pixel: below that is sub-pixel text rounding. */
const TOLERANCE = 1;

function Measure() {
  const host = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState<Array<[string, Box, Box]>>([]);

  useLayoutEffect(() => {
    const aside = host.current?.querySelector("aside");
    if (!aside) return;
    const a = aside.getBoundingClientRect();
    const rel = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return [
        Math.round(r.x - a.x), Math.round(r.y - a.y),
        Math.round(r.width), Math.round(r.height),
      ];
    };
    const links = [...aside.querySelectorAll("a")];
    const heads = [...aside.querySelectorAll("p")].filter((p) =>
      ["Overview", "Compressor Management", "Reports", "Others"]
        .includes(p.textContent?.trim() ?? ""));
    const found: Element[] = [
      aside,
      aside.querySelector("header")!,
      heads[0], links[0], links[1], links[2],
      heads[1], links[3], links[4], links[5],
      heads[2], links[6],
      aside.querySelector(":scope > div:nth-of-type(2)")!,
      heads[3], links[7], links[8],
    ];
    setRows(FIGMA.map(([name, want], i) => [name, want, rel(found[i])]));
  }, []);

  const fails = rows.filter(([, w, g]) =>
    g.some((v, i) => Math.abs(v - w[i]) > TOLERANCE));

  return (
    <div className="flex gap-6">
      {/* Measured off-screen but laid out for real, so the numbers are real. */}
      <div ref={host} className="h-[1024px] w-[261px] overflow-hidden ring-1 ring-neutral-300">
        <Built />
      </div>

      <div className="flex-1">
        <p className={
          "mb-3 inline-block rounded-md px-3 py-1.5 text-[13px] font-medium " +
          (fails.length === 0
            ? "bg-emerald-100 text-emerald-800"
            : "bg-red-100 text-red-800")
        }>
          {rows.length - fails.length}/{rows.length} boxes within {TOLERANCE}px
        </p>
        <table className="w-full max-w-[640px] border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-neutral-300 text-left text-neutral-500">
              <th className="py-1.5 font-normal">box</th>
              <th className="py-1.5 font-normal">figma</th>
              <th className="py-1.5 font-normal">built</th>
              <th className="py-1.5 font-normal">delta</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, want, got]) => {
              const delta = got.map((v, i) => v - want[i]);
              const ok = delta.every((v) => Math.abs(v) <= TOLERANCE);
              return (
                <tr key={name} className="border-b border-neutral-200">
                  <td className="py-1.5">{name}</td>
                  <td className="py-1.5 tabular-nums text-neutral-500">{want.join(", ")}</td>
                  <td className="py-1.5 tabular-nums text-neutral-500">{got.join(", ")}</td>
                  <td className={"py-1.5 tabular-nums " + (ok ? "text-emerald-700" : "text-red-700")}>
                    {ok ? "—" : delta.join(", ")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
