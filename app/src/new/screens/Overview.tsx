import {
  ArrowRight, ChartLineDown, CurrencyInr, Leaf, Scales, Warning,
} from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { assessment, fmtInr, fmtInt, fmtPct, fmtT } from "@/data/assessment";
import { Bars, Donut, Gauge } from "../charts";
import { Pill, Sev, Tier, type SevLevel, type TierName } from "../ui";
import { Figure, Kpi, KpiRow, Legend, Note, Panel } from "../ui/surfaces";

/**
 * Facility Overview.
 *
 * The anatomy is the one every screen uses (`design.md`): KPI row → the one
 * primary object → supporting panels → row → drawer. Here the primary object
 * is the **energy balance**, because that is the finding the product exists to
 * produce: computed demand against billed demand, with the residual named
 * rather than smoothed away.
 *
 * Every figure is `src/data/assessment.json`, which is real engine output, and
 * every one carries its provenance tier. Nothing on this screen is invented —
 * where the engine has no number, the screen says so.
 */
export default function Overview() {
  const { facility, closure, sec, emissions, bundle } = assessment;

  return (
    <>
      <KpiRow>
        <Kpi
          icon={Leaf} label="Annual emissions" tier="T1"
          value={fmtT(emissions.baselineT)} unit="tCO₂e"
          sub={`${fmtPct(emissions.lines[0].share, 0)} from ${emissions.lines[0].source.toLowerCase()}`}
        />
        <Kpi
          icon={ChartLineDown} label="Specific energy" tier={sec.tier as TierName}
          value={fmtPct(sec.gamma)} unit="over benchmark"
          sub={`${fmtInt(sec.value)} against ${fmtInt(sec.benchmark ?? 0)} ${sec.unit}`}
        />
        <Kpi
          icon={Scales} label="Unexplained demand" tier={closure.tier as TierName}
          value={fmtPct(closure.rho)} unit="of the bill"
          sub={`${fmtInt(closure.gapKwh)} kWh · ${fmtInr(closure.gapCostInr)} a year`}
        />
        <Kpi
          icon={CurrencyInr} label="Identified saving" tier={bundle.tier as TierName}
          value={fmtInr(bundle.annualSaving)} unit="a year"
          sub={`${fmtT(bundle.abatementT)} tCO₂e · ${Math.round(bundle.paybackMonths)} month payback`}
        />
      </KpiRow>

      <div className="ga-split ga-split--wide">
        <Balance />
        <Split />
      </div>

      <div className="ga-split">
        <Benchmark />
        <Schemes />
      </div>

      {/* A table wants width. In a half column its four columns wrapped to
          four lines a row, so it runs full-bleed. */}
      <Findings />

      <Note icon={Warning} items={bundle.warnings} />

      <Panel
        title="What this is built from"
        sub={`${facility.name} · ${facility.district} · ${facility.sector.replace(/_/g, " ")}`}
      >
        <p style={{ margin: 0, fontSize: "var(--ga-text-md)", lineHeight: "var(--ga-leading-body)", color: "var(--ga-ink-2)" }}>
          One billed period of {fmtInt(closure.billedKwh)} kWh, a
          {" "}{facility.contractDemandKva} kVA contract demand, an asset list with
          nameplate ratings, and {facility.productOutput.value}
          {" "}{facility.productOutput.unit} of output. No meters are installed, so
          every derived quantity is tier T2 at &plusmn;15% and the closure
          residual is T3. A meter narrows its own branch to &plusmn;2%.
        </p>
      </Panel>
    </>
  );
}

/**
 * The energy balance. This is the differentiator and it gets the widest panel.
 *
 * Computed demand is the sum of nameplate × hours × load factor per asset. The
 * residual is what the bill charges for and the asset list cannot explain, and
 * it is drawn in the severity ramp rather than a series colour because it is a
 * finding, not another asset.
 */
function Balance() {
  const { closure } = assessment;
  const rows = [
    ...closure.perAsset.map((a, i) => ({
      name: a.name,
      value: a.kwh,
      unit: "kWh",
      color: `var(--ga-chart-${Math.min(i + 1, 3)})`,
    })),
    {
      name: "Unattributed residual",
      value: closure.gapKwh,
      unit: "kWh",
      color: "var(--ga-sev-high)",
    },
  ];

  return (
    <Panel
      title="Energy balance"
      sub="Computed demand against the bill. The residual is the finding — no instrumentation required to see it."
      aside={
        <Pill tone={closure.isMaterial ? "warn" : "ok"} dot>
          {closure.isMaterial ? "Material gap" : "Closes"}
        </Pill>
      }
    >
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ga-space-6)" }}>
        <div>
          <p className="ga-kpi__sub" style={{ marginBottom: 2 }}>Attributable</p>
          <Figure value={fmtInt(closure.attributableKwh)} unit="kWh" tier="T2" size="sm" />
        </div>
        <div>
          <p className="ga-kpi__sub" style={{ marginBottom: 2 }}>Billed</p>
          <Figure value={fmtInt(closure.billedKwh)} unit="kWh" tier="T1" size="sm" />
        </div>
        <div>
          <p className="ga-kpi__sub" style={{ marginBottom: 2 }}>Residual</p>
          <Figure value={fmtInt(closure.gapKwh)} unit="kWh" tier="T3" size="sm" />
        </div>
      </div>

      <Bars rows={rows} max={Math.max(...rows.map((r) => r.value))} />

      <p style={{ margin: 0, fontSize: "var(--ga-text-base)", color: "var(--ga-ink-3)", lineHeight: "var(--ga-leading-snug)" }}>
        {fmtPct(closure.rho)} of the bill is unaccounted for, worth{" "}
        {fmtInr(closure.gapCostInr)} a year at the facility tariff. Above the 5%
        materiality threshold, so it is reported.
      </p>
    </Panel>
  );
}

/** Where the footprint actually sits. One slice is 92%, so the shape is the point. */
function Split() {
  const { emissions } = assessment;
  const slices = emissions.lines.map((l, i) => ({
    name: l.source,
    value: l.t,
    color: i === 0 ? "var(--ga-chart-1)" : "var(--ga-chart-3)",
  }));
  return (
    <Panel title="Footprint" sub="Electricity and embodied material, by source">
      <div style={{ display: "grid", placeItems: "center" }}>
        <Donut slices={slices} centre={fmtT(emissions.baselineT)} centreUnit="tCO₂e a year" />
      </div>
      <Legend
        rows={emissions.lines.map((l, i) => ({
          name: l.source,
          value: `${fmtT(l.t)} · ${fmtPct(l.share, 0)}`,
          color: i === 0 ? "var(--ga-chart-1)" : "var(--ga-chart-3)",
        }))}
      />
      <p style={{ margin: 0, fontSize: "var(--ga-text-base)", color: "var(--ga-ink-3)", lineHeight: "var(--ga-leading-snug)" }}>
        Material dominates, which is why the largest single measure is a
        substitution and not an efficiency retrofit.
      </p>
    </Panel>
  );
}

/** Specific energy against the cluster benchmark, and what closing it is worth. */
function Benchmark() {
  const { sec } = assessment;
  return (
    <Panel
      title="Specific energy"
      sub={`Against a cluster benchmark of ${fmtInt(sec.benchmark ?? 0)} ${sec.unit}`}
      aside={<Tier tier={sec.tier as TierName} />}
    >
      <Gauge
        label="Specific energy consumption"
        value={sec.value}
        max={2000}
        benchmark={sec.benchmark ?? 0}
        best={sec.bestObserved ?? undefined}
        unit={sec.unit}
      />
      <p style={{ margin: 0, fontSize: "var(--ga-text-base)", color: "var(--ga-ink-3)", lineHeight: "var(--ga-leading-snug)" }}>
        {fmtPct(sec.gamma)} above benchmark. Reaching it would recover{" "}
        {fmtInt(sec.recoverableKwh)} kWh a year.
      </p>
    </Panel>
  );
}

/**
 * Scheme support. The engine matches the bundle against real schemes and
 * records what each one requires — so the panel lists the conditions rather
 * than implying the money is already won.
 */
function Schemes() {
  const { bundle } = assessment;
  const scheme = bundle.eligible[0];
  if (!scheme) {
    return (
      <Panel title="Scheme support" sub="Against the bundled measures">
        <Pill tone="unmeasured">No scheme matched</Pill>
      </Panel>
    );
  }
  return (
    <Panel
      title="Scheme support"
      sub={scheme.authority}
      aside={<Pill tone="ok" dot>Qualifies</Pill>}
    >
      <Figure value={fmtInr(scheme.support)} unit="of support" tier={bundle.tier as TierName} />
      <p style={{ margin: 0, fontSize: "var(--ga-text-base)", lineHeight: "var(--ga-leading-snug)", color: "var(--ga-ink-2)" }}>
        {scheme.name}
      </p>
      <div>
        <p className="ga-kpi__sub" style={{ marginBottom: "var(--ga-space-2)" }}>
          Conditions, all of which must hold
        </p>
        <ul style={{ margin: 0, paddingInlineStart: "var(--ga-space-4)", display: "grid", gap: "var(--ga-space-1)", fontSize: "var(--ga-text-base)", color: "var(--ga-ink-2)", lineHeight: "var(--ga-leading-snug)" }}>
          {scheme.requires.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </div>
      <p style={{ margin: 0, fontSize: "var(--ga-text-base)", color: "var(--ga-ink-3)", lineHeight: "var(--ga-leading-snug)" }}>
        Net capital after support: {fmtInr(bundle.netCapex)} against{" "}
        {fmtInr(bundle.capex)} gross.
      </p>
    </Panel>
  );
}

/**
 * The ranked losses. Ordering is the engine's — magnitude 0.50, benchmark gap
 * 0.20, recoverability 0.20, actionability 0.10 — not a sort by size.
 */
function Findings() {
  const { losses } = assessment;
  const level = (score: number): SevLevel =>
    score >= 0.55 ? "critical" : score >= 0.35 ? "high" : score >= 0.2 ? "moderate" : "low";

  return (
    <Panel
      title="Ranked findings"
      sub="By abatement, benchmark gap, recoverability and how actionable it is"
      aside={
        <Link to="/new/app/actions" className="ga-btn ga-btn--ghost ga-btn--sm">
          <span className="ga-btn__label">All measures<ArrowRight size={14} aria-hidden /></span>
        </Link>
      }
      flush
    >
      <div className="ga-tablewrap">
        <table className="ga-table">
          <thead>
            <tr>
              <th>Finding</th>
              <th>Class</th>
              <th className="ga-table__num">tCO₂e</th>
              <th>Severity</th>
            </tr>
          </thead>
          <tbody>
            {losses.map((l) => (
              <tr key={l.id}>
                <td>
                  <span className="ga-table__strong">{l.title}</span>
                  <br />
                  <span style={{ color: "var(--ga-ink-3)" }}>{l.detail}</span>
                </td>
                <td><code style={{ fontFamily: "var(--ga-font-mono)", color: "var(--ga-ink-2)" }}>{l.class}</code></td>
                <td className="ga-table__num">
                  {fmtT(l.t)} <Tier tier={l.tier as TierName} />
                </td>
                <td><Sev level={level(l.score)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
