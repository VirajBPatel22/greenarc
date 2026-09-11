import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * The acceptance test every component has to pass before it is called done.
 *
 * Four views:
 *
 * - **side** — built and source next to each other, both at 1:1.
 * - **overlay** — the render at 50% over the build. Drift shows as doubled
 *   edges, which is the fastest way to see a two-pixel error.
 * - **wipe** — a slider through the same stack.
 * - **measure** — every box measured out of the live DOM and differenced
 *   against the values read from the file. This is the one that settles it.
 *
 * The source image is the full screen render; `crop` says where in it the
 * component sits, so one export serves every component on the screen.
 */
export type Box = [x: number, y: number, w: number, h: number];

export interface CheckSpec {
  /** Figma node id, shown in the header so the claim is checkable. */
  node: string;
  /** Component size in px, from the file. */
  frame: [w: number, h: number];
  /** Where the component sits inside `render`, in px. */
  crop: [x: number, y: number];
  /** The screen export, 1:1. */
  render: string;
  /** Size of that export, so the crop maths holds if it is ever re-exported. */
  renderSize: [w: number, h: number];
  /** Named boxes from the file, as x, y, w, h relative to the component. */
  boxes: Array<[name: string, box: Box]>;
  /** Returns the built elements matching `boxes`, in the same order. */
  probe: (root: HTMLElement) => Array<Element | null | undefined>;
}

/** A box passes at one pixel; below that is sub-pixel text rounding. */
const TOLERANCE = 1;

const MODES = ["side", "overlay", "wipe", "measure"] as const;
type Mode = (typeof MODES)[number];

export function Check({ spec, children }: { spec: CheckSpec; children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("side");
  const [x, setX] = useState(50);

  return (
    <div className="min-h-screen bg-neutral-100 p-6 font-sans">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex gap-1 rounded-lg bg-white p-1">
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={
                "rounded-md px-3 py-1.5 text-[13px] " +
                (mode === m ? "bg-[#2B6BE2] text-white" : "text-neutral-600 hover:bg-neutral-100")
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
          Figma node {spec.node} &middot; {spec.frame[0]}&times;{spec.frame[1]}
        </p>
      </div>

      {mode === "measure" ? (
        <Measure spec={spec}>{children}</Measure>
      ) : mode === "side" ? (
        <div className="flex flex-wrap gap-6">
          <Pane spec={spec} label="built">{children}</Pane>
          <Pane spec={spec} label="figma"><Render spec={spec} /></Pane>
        </div>
      ) : (
        <Pane spec={spec} label={mode}>
          <div className="relative" style={{ width: spec.frame[0], height: spec.frame[1] }}>
            {children}
            <div
              className="absolute inset-0"
              style={mode === "overlay"
                ? { opacity: 0.5 }
                : { clipPath: `inset(0 0 0 ${x}%)` }}
            >
              <Render spec={spec} />
            </div>
          </div>
        </Pane>
      )}
    </div>
  );
}

function Pane({
  spec, label, children,
}: { spec: CheckSpec; label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-[12px] uppercase tracking-wide text-neutral-500">{label}</p>
      <div
        className="overflow-hidden bg-white ring-1 ring-neutral-300"
        style={{ width: spec.frame[0], height: spec.frame[1] }}
      >
        {children}
      </div>
    </div>
  );
}

/** The screen export, offset so the component's own box is in view. */
function Render({ spec }: { spec: CheckSpec }) {
  const [w, h] = spec.frame;
  const [cx, cy] = spec.crop;
  return (
    <div
      style={{
        width: w, height: h,
        backgroundImage: `url(${spec.render})`,
        backgroundSize: `${spec.renderSize[0]}px ${spec.renderSize[1]}px`,
        backgroundPosition: `-${cx}px -${cy}px`,
        backgroundRepeat: "no-repeat",
      }}
    />
  );
}

function Measure({ spec, children }: { spec: CheckSpec; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState<Array<[string, Box, Box | null]>>([]);

  useLayoutEffect(() => {
    const root = host.current;
    if (!root) return;
    const origin = root.getBoundingClientRect();
    const found = spec.probe(root);
    setRows(spec.boxes.map(([name, want], i) => {
      const el = found[i];
      if (!el) return [name, want, null];
      const r = el.getBoundingClientRect();
      return [name, want, [
        Math.round(r.x - origin.x), Math.round(r.y - origin.y),
        Math.round(r.width), Math.round(r.height),
      ]];
    }));
  }, [spec]);

  const bad = rows.filter(([, w, g]) =>
    !g || g.some((v, i) => Math.abs(v - w[i]) > TOLERANCE));

  return (
    <div className="flex flex-wrap gap-6">
      <div
        ref={host}
        className="shrink-0 overflow-hidden bg-white ring-1 ring-neutral-300"
        style={{ width: spec.frame[0], height: spec.frame[1] }}
      >
        {children}
      </div>

      <div className="min-w-[420px] flex-1">
        <p className={
          "mb-3 inline-block rounded-md px-3 py-1.5 text-[13px] font-medium " +
          (rows.length > 0 && bad.length === 0
            ? "bg-emerald-100 text-emerald-800"
            : "bg-red-100 text-red-800")
        }>
          {rows.length - bad.length}/{rows.length} boxes within {TOLERANCE}px
        </p>
        <table className="w-full max-w-[680px] border-collapse text-[13px]">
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
              const delta = got?.map((v, i) => v - want[i]);
              const ok = delta?.every((v) => Math.abs(v) <= TOLERANCE) ?? false;
              return (
                <tr key={name} className="border-b border-neutral-200">
                  <td className="py-1.5">{name}</td>
                  <td className="py-1.5 tabular-nums text-neutral-500">{want.join(", ")}</td>
                  <td className="py-1.5 tabular-nums text-neutral-500">
                    {got ? got.join(", ") : "not found"}
                  </td>
                  <td className={"py-1.5 tabular-nums " + (ok ? "text-emerald-700" : "text-red-700")}>
                    {ok ? "—" : (delta?.join(", ") ?? "—")}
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
