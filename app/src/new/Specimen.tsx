import "./tokens.css";

/**
 * The token specimen. Not a product screen — the proof that the locked system
 * in `design.md` is real and legible before anything is built on it.
 *
 * Everything here reads a token by name. If a value appears inline in this
 * file, the system has a hole in it.
 */
export default function Specimen() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--ga-page)",
        color: "var(--ga-ink)",
        fontFamily: "var(--ga-font-sans)",
        fontSize: "var(--ga-text-md)",
        padding: "var(--ga-space-8) var(--ga-space-6)",
      }}
    >
      <div style={{ margin: "0 auto", maxWidth: "68rem", display: "grid", gap: "var(--ga-space-10)" }}>
        <header style={{ display: "grid", gap: "var(--ga-space-2)" }}>
          <p style={caps}>GreenArc · locked system</p>
          <h1
            style={{
              fontFamily: "var(--ga-font-display)",
              fontSize: "var(--ga-text-4xl)",
              fontWeight: "var(--ga-weight-semi)" as unknown as number,
              letterSpacing: "var(--ga-tracking-display)",
              lineHeight: "var(--ga-leading-tight)",
              margin: 0,
            }}
          >
            One anchor hue, three faces, a 4pt grid
          </h1>
          <p style={{ color: "var(--ga-ink-2)", lineHeight: "var(--ga-leading-body)", maxWidth: "46rem" }}>
            The palette is the licensed kit&rsquo;s, harvested by frequency and
            converted to OKLCH. The rules it has to obey are in{" "}
            <code style={mono}>design.md</code>.
          </p>
        </header>

        <Section title="Accent ramp" note="261° · the kit's #2B6BE2 is 500">
          <Swatches
            items={[
              ["50", "--ga-blue-50"], ["100", "--ga-blue-100"], ["200", "--ga-blue-200"],
              ["300", "--ga-blue-300"], ["400", "--ga-blue-400"], ["500", "--ga-blue-500"],
              ["600", "--ga-blue-600"], ["700", "--ga-blue-700"],
            ]}
          />
        </Section>

        <Section title="Neutrals" note="cool cast at 265°, not dead grey">
          <Swatches
            items={[
              ["0", "--ga-grey-0"], ["25", "--ga-grey-25"], ["50", "--ga-grey-50"],
              ["100", "--ga-grey-100"], ["200", "--ga-grey-200"], ["300", "--ga-grey-300"],
              ["400", "--ga-grey-400"], ["500", "--ga-grey-500"], ["600", "--ga-grey-600"],
              ["700", "--ga-grey-700"], ["800", "--ga-grey-800"], ["900", "--ga-grey-900"],
            ]}
          />
        </Section>

        <Section title="Semantic" note="muted, each with an ink for its own tint">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ga-space-3)" }}>
            {([["danger", "--ga-danger"], ["success", "--ga-success"], ["warning", "--ga-warning"]] as const)
              .map(([name, v]) => (
                <span
                  key={name}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: "var(--ga-space-2)",
                    background: `var(${v}-tint)`, color: `var(${v}-ink)`,
                    border: "1px solid var(--ga-border)",
                    borderRadius: "var(--ga-radius-chip)",
                    padding: "var(--ga-space-2) var(--ga-space-3)",
                    fontSize: "var(--ga-text-base)", fontWeight: 500,
                  }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: "var(--ga-radius-pill)", background: `var(${v})` }} />
                  {name}
                </span>
              ))}
          </div>
        </Section>

        <Section title="Provenance tiers" note="T4 is unfilled on purpose — no meter is information">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ga-space-3)", alignItems: "center" }}>
            {(["T1", "T2", "T3"] as const).map((t, i) => (
              <span key={t} style={{ ...tier, color: `var(--ga-tier-${i + 1})`, borderColor: `var(--ga-tier-${i + 1})` }}>
                {t}
              </span>
            ))}
            <span style={{ ...tier, color: "var(--ga-tier-4)", borderColor: "var(--ga-tier-4)", borderStyle: "dashed" }}>
              T4
            </span>
            <span style={{ color: "var(--ga-ink-3)", fontSize: "var(--ga-text-base)" }}>
              documented ±5% · derived ±15% · assumed · metered ±2%
            </span>
          </div>
        </Section>

        <Section title="Severity" note="grey → blue → amber → red. Four steps, not a rainbow">
          <div style={{ display: "flex", gap: "var(--ga-space-1)", alignItems: "flex-end", height: 56 }}>
            {(["none", "low", "moderate", "high", "critical"] as const).map((s, i) => (
              <div key={s} style={{ display: "grid", gap: "var(--ga-space-1)", justifyItems: "center" }}>
                <div style={{
                  width: 56, height: 12 + i * 10,
                  background: `var(--ga-sev-${s})`, borderRadius: "var(--ga-radius-chip)",
                }} />
                <span style={{ ...caps, fontSize: "var(--ga-text-xs)" }}>{s}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Type" note="Space Grotesk display · Inter UI · JetBrains Mono figures">
          <div style={{ display: "grid", gap: "var(--ga-space-4)" }}>
            <p style={{ ...display, fontSize: "var(--ga-text-3xl)", margin: 0 }}>7,894 tCO₂e a year</p>
            <p style={{ ...display, fontSize: "var(--ga-text-2xl)", margin: 0 }}>Closure gap, 17.6%</p>
            <p style={{ margin: 0, maxWidth: "46rem", lineHeight: "var(--ga-leading-body)", color: "var(--ga-ink-2)" }}>
              Body copy is Inter at 14/1.55. It carries every label, control and
              paragraph in the product, which is the job the kit already gave it.
            </p>
            <p style={{ ...mono, margin: 0 }}>
              1,56,192 kWh · ₹11,71,440 · FAC-001 · ⌘K
            </p>
          </div>
        </Section>

        <Section title="Surfaces and radii" note="hairlines separate; one ambient tier for things that float">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ga-space-4)" }}>
            <Box label="card · r12 · hairline" style={{ borderRadius: "var(--ga-radius-card)" }} />
            <Box label="surface · r16" style={{ borderRadius: "var(--ga-radius-surface)" }} />
            <Box label="pop · r12 · shadow" style={{ borderRadius: "var(--ga-radius-card)", boxShadow: "var(--ga-shadow-pop)", borderColor: "transparent" }} />
          </div>
        </Section>

        <Section title="Space" note="4pt base; 8 and up carry structure">
          <div style={{ display: "flex", alignItems: "flex-end", gap: "var(--ga-space-3)" }}>
            {([1, 2, 3, 4, 5, 6, 8, 10, 12, 16] as const).map((n) => (
              <div key={n} style={{ display: "grid", gap: "var(--ga-space-1)", justifyItems: "center" }}>
                <div style={{ width: `var(--ga-space-${n})`, height: `var(--ga-space-${n})`, background: "var(--ga-accent)", borderRadius: 2 }} />
                <span style={{ ...mono, fontSize: "var(--ga-text-xs)", color: "var(--ga-ink-3)" }}>{n}</span>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

const caps: React.CSSProperties = {
  margin: 0,
  fontFamily: "var(--ga-font-mono)",
  fontSize: "var(--ga-text-sm)",
  letterSpacing: "var(--ga-tracking-caps)",
  textTransform: "uppercase",
  color: "var(--ga-ink-3)",
};

const display: React.CSSProperties = {
  fontFamily: "var(--ga-font-display)",
  fontWeight: 600,
  letterSpacing: "var(--ga-tracking-display)",
  lineHeight: "var(--ga-leading-tight)",
  fontVariantNumeric: "tabular-nums",
};

const mono: React.CSSProperties = {
  fontFamily: "var(--ga-font-mono)",
  fontSize: "var(--ga-text-base)",
  fontVariantNumeric: "tabular-nums",
  color: "var(--ga-ink-2)",
};

const tier: React.CSSProperties = {
  fontFamily: "var(--ga-font-mono)",
  fontSize: "var(--ga-text-xs)",
  fontWeight: 500,
  border: "1px solid",
  borderRadius: "var(--ga-radius-chip)",
  padding: "1px var(--ga-space-1)",
};

function Section({
  title, note, children,
}: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section style={{ display: "grid", gap: "var(--ga-space-4)" }}>
      <div style={{ display: "grid", gap: "var(--ga-space-1)" }}>
        <h2 style={{ ...display, fontSize: "var(--ga-text-xl)", margin: 0 }}>{title}</h2>
        <p style={{ margin: 0, color: "var(--ga-ink-3)", fontSize: "var(--ga-text-base)" }}>{note}</p>
      </div>
      {children}
    </section>
  );
}

function Swatches({ items }: { items: [string, string][] }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ga-space-2)" }}>
      {items.map(([label, token]) => (
        <div key={token} style={{ display: "grid", gap: "var(--ga-space-1)", justifyItems: "center" }}>
          <div style={{
            width: 68, height: 44, background: `var(${token})`,
            border: "1px solid var(--ga-border)", borderRadius: "var(--ga-radius-chip)",
          }} />
          <span style={{ ...mono, fontSize: "var(--ga-text-xs)", color: "var(--ga-ink-3)" }}>{label}</span>
        </div>
      ))}
    </div>
  );
}

function Box({ label, style }: { label: string; style: React.CSSProperties }) {
  return (
    <div
      style={{
        width: 200, height: 96, background: "var(--ga-surface)",
        borderWidth: 1, borderStyle: "solid", borderColor: "var(--ga-border)",
        display: "grid", placeItems: "center",
        color: "var(--ga-ink-3)", fontSize: "var(--ga-text-sm)",
        ...style,
      }}
    >
      {label}
    </div>
  );
}
