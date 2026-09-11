import { useState } from "react";

/**
 * Side-by-side against the source.
 *
 * This page exists because a layout was once built without ever being compared
 * to the screen it was supposed to reproduce. Build a screen, open this, drag
 * the slider. If the two do not line up, the screen is not finished.
 */
const SCREENS = [
  { key: "dashboard", label: "Dashboard", route: "/", src: "/figma/dashboard.png" },
];

export default function Compare() {
  const [split, setSplit] = useState(50);
  const [screen, setScreen] = useState(SCREENS[0]);

  return (
    <div className="min-h-full bg-[#FCFCFD] p-5">
      <header className="mb-4 flex items-center gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#0D0D12]">
            Compare against Figma
          </h1>
          <p className="font-body text-[11px] text-[#818898]">
            Drag to wipe between the source render and the built screen. Both at 1440.
          </p>
        </div>
        <select
          value={screen.key}
          onChange={(e) => setScreen(SCREENS.find((s) => s.key === e.target.value)!)}
          className="ml-auto h-11 rounded-xl border border-[#DFE1E7] bg-white px-3 font-body text-[13px]"
        >
          {SCREENS.map((s) => (
            <option key={s.key} value={s.key}>{s.label}</option>
          ))}
        </select>
        <a href={screen.route}
           className="grid h-11 place-items-center rounded-xl bg-[#2D71F7] px-4 text-[13px] font-semibold text-white">
          Open built screen
        </a>
      </header>

      <input type="range" min={0} max={100} value={split}
             onChange={(e) => setSplit(Number(e.target.value))}
             className="mb-3 w-full accent-[#2D71F7]" />

      <div className="relative w-[1440px] max-w-full overflow-hidden rounded-card border border-[#DFE1E7] bg-white">
        <img src={screen.src} alt="Figma reference" className="block w-full" />
        <div className="absolute inset-0 overflow-hidden border-r-2 border-[#2D71F7]"
             style={{ width: `${split}%` }}>
          <iframe title="built" src={screen.route}
                  className="h-full w-[1440px] border-0" style={{ minHeight: "100%" }} />
        </div>
        <span className="absolute left-3 top-3 rounded-pill bg-[#2D71F7] px-2.5 py-1 font-body text-[11px] font-semibold text-white">
          built
        </span>
        <span className="absolute right-3 top-3 rounded-pill bg-[#0D0D12] px-2.5 py-1 font-body text-[11px] font-semibold text-white">
          figma
        </span>
      </div>
    </div>
  );
}
