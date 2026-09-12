import {
  ArrowRight, CheckCircle, CloudWarning, Download, FileDashed, Plus, Warning,
  WifiSlash,
} from "@phosphor-icons/react";
import { useState } from "react";

import {
  Button, Empty, ErrorState, Field, Kbd, Pill, Sev, Skeleton, Tier,
  type Async, type ButtonSize, type ButtonVariant,
} from ".";

/**
 * The 8-state demo page Hallmark requires of every interactive component.
 *
 * Not production code — open it, check the kit works, move on. The forcing
 * classes (`is-hover` / `is-focus` / `is-active`) exist only so hover, focus
 * and active can be seen at the same time as the other five; nothing in the
 * product sets them.
 *
 * The live row at the top is the honest test: press it and watch a real
 * `loading → success` or `loading → error` cycle, because a state that only
 * exists as a forced class has never actually run.
 */
export default function States() {
  return (
    <div className="ga-doc">
      <header className="ga-doc__head">
        <p className="ga-doc__eyebrow">GreenArc · component inventory</p>
        <h1 className="ga-doc__h1">Eight states, or it does not ship</h1>
        <p className="ga-doc__lede">
          Geometry and paint are the licensed kit&rsquo;s where it has an
          opinion. The kit ships <strong>default</strong>,{" "}
          <strong>hover</strong> and <strong>disabled</strong>; focus-visible,
          active, loading, error and success are ours, derived from the same
          palette. A control missing five states is not shippable.
        </p>
      </header>

      <LiveRow />
      <ButtonMatrix />
      <ButtonSizes />
      <FieldStates />
      <Badges />
      <Loading />
      <EdgeStates />
    </div>
  );
}

// ---------------------------------------------------------------------------

const STATES: Array<{ label: string; props: Record<string, unknown> }> = [
  { label: "default",  props: {} },
  { label: "hover",    props: { force: "hover" } },
  { label: "focus",    props: { force: "focus" } },
  { label: "active",   props: { force: "active" } },
  { label: "disabled", props: { disabled: true } },
  { label: "loading",  props: { state: "loading" } },
  { label: "error",    props: { state: "error" } },
  { label: "success",  props: { state: "success" } },
];

/** Runs the real async cycle, so the transient states are proven, not posed. */
function LiveRow() {
  const [state, setState] = useState<Async>("idle");

  const run = (outcome: Async) => {
    setState("loading");
    window.setTimeout(() => setState(outcome), 900);
    window.setTimeout(() => setState("idle"), 2600);
  };

  return (
    <Section
      title="Live"
      note="Press one. The cycle is real — loading, then the outcome for a moment, then idle. The label never changes, so the width never moves."
    >
      <div className="ga-doc__row">
        {/* The label never changes, so the button holds its width through the
            whole cycle. The outcome is carried by the skin and the icon — a
            control that resizes when it reports back makes the row next to it
            jump, and on a table of actions that is how you misclick. */}
        <Button
          state={state}
          icon={state === "success" ? CheckCircle : state === "error" ? Warning : Download}
          onClick={() => run("success")}
        >
          Export assessment
        </Button>
        <Button variant="stroke" onClick={() => run("error")}>
          Make it fail
        </Button>
        <span className="ga-doc__hint">
          state: <code>{state}</code>
        </span>
      </div>
    </Section>
  );
}

function ButtonMatrix() {
  const variants: ButtonVariant[] = ["primary", "secondary", "stroke", "ghost", "danger"];
  return (
    <Section
      title="Button · variant × state"
      note="Five variants, eight states. primary, secondary, stroke and ghost are the kit's; danger is ours — a data product needs a destructive action and the kit has none."
    >
      <div className="ga-doc__scroll">
        <table className="ga-doc__table">
          <thead>
            <tr>
              <th />
              {STATES.map((s) => <th key={s.label}>{s.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {variants.map((v) => (
              <tr key={v}>
                <th scope="row">{v}</th>
                {STATES.map((s) => (
                  <td key={s.label}>
                    <Button variant={v} {...s.props}>Save</Button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function ButtonSizes() {
  const sizes: Array<[ButtonSize, string]> = [
    ["sm", "32 · r6 · 13px — ours, for dense table rows"],
    ["md", "36 · r8 · 14px — the kit's Small, our default"],
    ["lg", "44 · r12 · 14px — the kit's Medium"],
  ];
  return (
    <Section title="Button · size" note="Two of the three are the kit's exactly; the compact size is ours.">
      <div className="ga-doc__stack">
        {sizes.map(([s, note]) => (
          <div key={s} className="ga-doc__row">
            <Button size={s} icon={Plus}>Add asset</Button>
            <Button size={s} variant="stroke" trailing={ArrowRight}>Open advisor</Button>
            <Button size={s} variant="ghost">Cancel</Button>
            <span className="ga-doc__hint">{note}</span>
          </div>
        ))}
      </div>
    </Section>
  );
}

function FieldStates() {
  return (
    <Section
      title="Field · eight states"
      note="The error message is the note slot, wired to aria-describedby with role=alert. Loading covers the value rather than emptying it."
    >
      <div className="ga-doc__grid">
        <Field label="Nameplate rating" placeholder="e.g. 250" note="Kilowatts, from the plate on the unit." defaultValue="" />
        <Field label="Nameplate rating" defaultValue="250" force="hover" note="Hover." />
        <Field label="Nameplate rating" defaultValue="250" force="focus" note="Focus-visible — 3px accent halo, never animated." />
        <Field label="Nameplate rating" defaultValue="250" force="active" note="Active." />
        <Field label="Nameplate rating" defaultValue="250" disabled note="Disabled — no meter on this unit." />
        <Field label="Nameplate rating" defaultValue="250" state="loading" note="Reading the bill…" />
        <Field label="Nameplate rating" defaultValue="2500000" state="error" required note="That is 2,500 kW. Check the plate — this looks like watts, not kilowatts." />
        <Field label="Nameplate rating" defaultValue="250" state="success" note="Matches the sanctioned load on the bill." />
      </div>
    </Section>
  );
}

function Badges() {
  return (
    <>
      <Section
        title="Provenance tier"
        note="Beside the number it qualifies, never in a footnote. T4 is an unfilled dashed slot: no meter is installed, and that is information rather than a gap to hide. Hover any badge for what it means."
      >
        <div className="ga-doc__row">
          <Figure value="7,894" unit="tCO₂e" tier="T1" />
          <Figure value="1,56,192" unit="kWh" tier="T2" />
          <Figure value="1,150" unit="kWh/t" tier="T3" />
          <Figure value="—" unit="metered" tier="T4" />
        </div>
      </Section>

      <Section title="Pill" note="Status, in the report's vocabulary rather than the kit's Running / Warning / Offline.">
        <div className="ga-doc__row">
          <Pill tone="ok" dot>Closes</Pill>
          <Pill tone="warn" dot>Gap 17.6%</Pill>
          <Pill tone="bad" dot>Over benchmark</Pill>
          <Pill tone="info" dot>Qualifies</Pill>
          <Pill>Draft</Pill>
          <Pill tone="unmeasured">Unmeasured</Pill>
        </div>
      </Section>

      <Section title="Severity" note="One ramp shared by the plant map, the ranked losses and the MACC bars. Grey → blue → amber → red.">
        <div className="ga-doc__row">
          <Sev level="none">No finding</Sev>
          <Sev level="low">Low</Sev>
          <Sev level="moderate">Moderate</Sev>
          <Sev level="high">High</Sev>
          <Sev level="critical">Critical</Sev>
        </div>
      </Section>

      <Section title="Keyboard" note="Mono, because it is a key and not a word.">
        <div className="ga-doc__row">
          <span className="ga-doc__hint">Search <Kbd>⌘</Kbd> <Kbd>K</Kbd></span>
          <span className="ga-doc__hint">Close <Kbd>Esc</Kbd></span>
        </div>
      </Section>
    </>
  );
}

function Figure({
  value, unit, tier,
}: { value: string; unit: string; tier: "T1" | "T2" | "T3" | "T4" }) {
  return (
    <span className="ga-doc__figure">
      <span className="ga-doc__figure-value">{value}</span>
      <span className="ga-doc__figure-unit">{unit}</span>
      <Tier tier={tier} />
    </span>
  );
}

function Loading() {
  return (
    <Section
      title="Skeleton"
      note="Mirrors the layout it replaces, so nothing jumps when the data lands. Never a bare spinner, never a blank flash."
    >
      <div className="ga-doc__skel-row">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="ga-doc__skel-card">
            <div className="ga-doc__row" style={{ gap: "var(--ga-space-3)" }}>
              <Skeleton w={40} h={40} r="var(--ga-radius-control)" />
              <div style={{ display: "grid", gap: 6, flex: 1 }}>
                <Skeleton w="60%" h={14} />
                <Skeleton w="85%" h={11} />
              </div>
            </div>
            <Skeleton w="45%" h={22} />
          </div>
        ))}
      </div>
    </Section>
  );
}

function EdgeStates() {
  return (
    <Section
      title="Empty and error"
      note="An empty state says what is missing and how to supply it. It never shows example rows — a table of plausible fake data is the fastest way to lose trust in every real number on the screen."
    >
      <div className="ga-doc__pair">
        <Empty
          icon={FileDashed}
          title="No bill for this period"
          action={<Button size="sm" icon={Plus}>Upload a bill</Button>}
        >
          The energy balance needs one billed period to close against. Upload a
          PDF or enter the billed units and the sanctioned load by hand.
        </Empty>
        <ErrorState
          icon={WifiSlash}
          title="Could not reach the factor registry"
          onRetry={() => undefined}
        >
          Emission factors are versioned and attributed, so the assessment will
          not fall back to an unsourced number. Nothing has been computed with a
          guess.
        </ErrorState>
      </div>
      <div className="ga-doc__pair" style={{ marginTop: "var(--ga-space-4)" }}>
        <Empty icon={CloudWarning} title="No meter on this unit">
          Every figure downstream of it is tier T2, derived from documented
          inputs at &plusmn;15%. A meter narrows that to &plusmn;2%.
        </Empty>
      </div>
    </Section>
  );
}

function Section({
  title, note, children,
}: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="ga-doc__section">
      <div className="ga-doc__section-head">
        <h2 className="ga-doc__h2">{title}</h2>
        <p className="ga-doc__note">{note}</p>
      </div>
      {children}
    </section>
  );
}
