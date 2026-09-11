import { Topbar } from "@/components/layout/Topbar";
import { Card, CardContent } from "@/components/ui/card";
import { NAV } from "@/components/layout/nav";

/** Every unbuilt route says what it will be and what it replaced. */
export default function Placeholder({ to }: { to: string }) {
  const item = NAV.flatMap((s) => s.items).find((i) => i.to === to);
  return (
    <>
      <Topbar title={item?.label ?? "Not built"} updated="Not built yet" />
      <div className="p-8">
        <Card>
          <CardContent className="space-y-2 py-12 text-center">
            <p className="text-base font-semibold text-neutral-1000">
              {item?.label}
            </p>
            <p className="font-body text-sm text-neutral-700">
              Replaces <em>{item?.was}</em> in the source kit.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
