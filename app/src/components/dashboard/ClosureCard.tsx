import { Card, CardContent, CardHeader, CardSubtitle, CardTitle } from "@/components/ui/card";
import { TierBadge } from "@/components/ui/pill";
import { assessment, fmtInr, fmtInt, fmtPct } from "@/data/assessment";

/**
 * The closure gap: billed demand against what declared assets can explain.
 *
 * This is the finding nothing else in the segment produces, and it comes from a
 * bill and an equipment list with no instrumentation at all.
 */
export function ClosureCard() {
  const { closure } = assessment;
  const attrPct = (closure.attributableKwh / closure.billedKwh) * 100;

  return (
    <Card className="border-danger-200">
      <CardHeader>
        <div>
          <CardTitle>Unattributed consumption</CardTitle>
          <CardSubtitle>Billed demand against what declared assets explain</CardSubtitle>
        </div>
        <TierBadge tier={closure.tier} />
      </CardHeader>
      <CardContent className="pt-4">
        <div className="flex items-baseline gap-2">
          <span className="text-h2 font-bold tabular-nums tracking-tight text-danger-700">
            {fmtPct(closure.rho)}
          </span>
          <span className="font-body text-sm text-neutral-700">
            of the bill, {fmtInt(closure.gapKwh)} kWh
          </span>
        </div>
        <p className="mt-1 font-body text-sm text-neutral-700">
          worth{" "}
          <strong className="font-semibold text-neutral-1000">
            {fmtInr(closure.gapCostInr)}
          </strong>{" "}
          a year
        </p>

        <div className="mt-5 flex h-8 overflow-hidden rounded-xl">
          <div
            className="flex items-center justify-center bg-brand-500 font-body text-xs font-semibold text-white"
            style={{ width: `${attrPct}%` }}
          >
            {fmtInt(closure.attributableKwh)}
          </div>
          <div className="flex flex-1 items-center justify-center bg-danger/80 font-body text-xs font-semibold text-white">
            {fmtInt(closure.gapKwh)}
          </div>
        </div>
        <div className="mt-2 flex justify-between font-body text-xs text-neutral-600">
          <span>attributable to declared assets</span>
          <span>unexplained</span>
        </div>

        <ul className="mt-5 space-y-2">
          {closure.perAsset.map((a) => (
            <li key={a.nodeId} className="flex items-center gap-3 font-body text-xs">
              <span className="flex-1 truncate text-neutral-800">{a.name}</span>
              <span className="tabular-nums text-neutral-700">{fmtInt(a.kwh)} kWh</span>
              <TierBadge tier={a.tier} />
            </li>
          ))}
        </ul>

        <p className="mt-4 rounded-xl bg-danger-50 p-3 font-body text-xs leading-relaxed text-danger-900">
          Typically idle-running equipment, undeclared load, or machines
          operating well below rated efficiency. A clamp meter and an afternoon
          will narrow it.
        </p>
      </CardContent>
    </Card>
  );
}
