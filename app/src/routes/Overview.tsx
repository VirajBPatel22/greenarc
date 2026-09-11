import { Link } from "react-router-dom";

/**
 * Facility Overview — the card from Figma node `20165:34889`, on the sizes in
 * `design/layout.ts`: fluid width, white, radius 16, 20px padding and 20px
 * between its rows.
 *
 * Deliberately empty. Components land here one at a time as each passes its
 * check route, so what is on screen is always what has been proved against the
 * source rather than what has been approximated towards it.
 *
 * Built so far: the sidebar (`/check/sidebar`) and the topbar
 * (`/check/topbar`), both of which are the frame around this card.
 *
 * Next in: the four metric cards — 260x120, radius 12, 16px padding, 20px
 * apart — then the gauge, the cycle grid, the ring chart and the table.
 */
export default function Overview() {
  return (
    <main className="flex min-h-[560px] flex-1 flex-col gap-5 rounded-2xl bg-white p-5">
      <Placeholder />
    </main>
  );
}

function Placeholder() {
  return (
    <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#DFE1E7]">
      <div className="max-w-[380px] px-6 py-10 text-center">
        <p className="text-[16px] font-medium leading-[26px] text-black">
          Nothing here yet, on purpose
        </p>
        <p className="mt-2 text-[14px] leading-[22px] text-[#6F6F6F]">
          The sidebar, the header and this card are built and audited. The
          contents go in one component at a time, each checked before the next
          starts.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          {[["/check/sidebar", "Sidebar check"], ["/check/topbar", "Topbar check"]]
            .map(([to, label]) => (
              <Link
                key={to} to={to}
                className="rounded-lg border border-[#DFE1E7] px-3 py-2 text-[13px] text-black hover:bg-[#F6F8FA]"
              >
                {label}
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
}
