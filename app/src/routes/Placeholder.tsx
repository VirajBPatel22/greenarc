import { NAV } from "@/components/layout/nav";

/**
 * Every unbuilt route says what it will be and what it replaced, inside the
 * same 1140x916 card the built screens use. The frame is real; the contents
 * arrive component by component.
 */
export default function Placeholder({ to }: { to: string }) {
  const item = NAV.flatMap((s) => s.items).find((i) => i.to === to);
  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-card bg-ui-card p-5">
      <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-ui-line">
        <div className="max-w-md px-6 py-10 text-center">
          <p className="text-ui-title font-medium text-ui-ink">
            {item?.label ?? "Not built"}
          </p>
          <p className="mt-2 text-ui-body text-ui-muted">
            Reproduces <em>{item?.was}</em> from the source kit. Not started —
            the sidebar and header are done, and the dashboard card is next.
          </p>
        </div>
      </div>
    </main>
  );
}
