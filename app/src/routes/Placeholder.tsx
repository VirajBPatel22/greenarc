import { NAV } from "@/components/layout/nav";

/**
 * Every unbuilt route says what it will be and what it replaced, inside the
 * same 1140x916 card the built screens use. The frame is real; the contents
 * arrive component by component.
 */
export default function Placeholder({ to }: { to: string }) {
  const item = NAV.flatMap((s) => s.items).find((i) => i.to === to);
  return (
    <main className="flex min-h-[916px] flex-1 flex-col rounded-[24px] bg-white p-5">
      <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#DFE1E7]">
        <div className="max-w-[420px] px-6 py-10 text-center">
          <p className="text-[16px] font-medium leading-[26px] text-black">
            {item?.label ?? "Not built"}
          </p>
          <p className="mt-2 text-[14px] leading-[22px] text-[#6F6F6F]">
            Reproduces <em>{item?.was}</em> from the source kit. Not started —
            the sidebar and topbar are done, and the dashboard card is next.
          </p>
        </div>
      </div>
    </main>
  );
}
