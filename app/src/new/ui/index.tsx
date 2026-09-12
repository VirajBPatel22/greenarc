/* Hallmark · component: inventory · genre: modern-minimal · theme: GreenArc locked
 * states: default · hover · focus · active · disabled · loading · error · success
 * contrast: pass
 *
 * The locked kit. Screens consume these; they do not restyle them and they do
 * not reach past them to the tokens. Geometry and paint come from the licensed
 * Figma kit where the kit has an opinion — see ui.css for the extraction table
 * and for which five states are ours rather than the kit's.
 */
import type { Icon } from "@phosphor-icons/react";
import {
  forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes,
  type ReactNode,
} from "react";

import "../tokens.css";
import "./ui.css";

/** Joins class names. Falsy parts drop out. */
export const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");

/**
 * A transient result state. `loading` makes the control inert; `error` and
 * `success` swap its skin without changing its size, so a row of buttons
 * never reflows when one of them reports back.
 */
export type Async = "idle" | "loading" | "error" | "success";

// --------------------------------------------------------------------- button

export type ButtonVariant = "primary" | "secondary" | "stroke" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  state?: Async;
  /** Leading icon. Phosphor, sized from the button's own scale. */
  icon?: Icon;
  /** Trailing icon — a caret, an arrow, a count. */
  trailing?: Icon;
  children?: ReactNode;
  /** Demo-page only: forces a pseudo-class so all eight states can be shown. */
  force?: "hover" | "focus" | "active";
}

const ICON: Record<ButtonSize, number> = { sm: 14, md: 16, lg: 18 };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary", size = "md", state = "idle",
    icon: Lead, trailing: Trail, force, className, children, disabled, ...rest
  },
  ref,
) {
  const busy = state === "loading";
  return (
    <button
      ref={ref}
      type="button"
      data-state={state === "idle" ? undefined : state}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cx(
        "ga-btn", `ga-btn--${variant}`, `ga-btn--${size}`,
        force && `is-${force}`, className,
      )}
      {...rest}
    >
      {busy && <span className="ga-spin" aria-hidden />}
      <span className="ga-btn__label">
        {!busy && Lead && <Lead size={ICON[size]} aria-hidden />}
        {children}
        {Trail && <Trail size={ICON[size]} aria-hidden />}
      </span>
    </button>
  );
});

// ----------------------------------------------------------------------- tier

export type TierName = "T1" | "T2" | "T3" | "T4";

/**
 * Provenance. Goes beside the number it qualifies.
 *
 * The title is not decoration — a bare "T2" means nothing to an operator on
 * their first day, and this is the label that decides whether they trust the
 * figure next to it.
 */
const TIER_MEANING: Record<TierName, string> = {
  T1: "Documented — bill, invoice or nameplate. ±5%.",
  T2: "Derived from documented inputs. ±15%.",
  T3: "Assumed — sector default or conversation. Wide band.",
  T4: "Metered. ±2%. Not available: no meter is installed.",
};

export function Tier({ tier, className }: { tier: TierName; className?: string }) {
  return (
    <abbr
      title={TIER_MEANING[tier]}
      className={cx("ga-tier", `ga-tier--${tier.toLowerCase()}`, className)}
      style={{ textDecoration: "none" }}
    >
      {tier}
    </abbr>
  );
}

// ----------------------------------------------------------------------- pill

export type PillTone = "neutral" | "ok" | "warn" | "bad" | "info" | "unmeasured";

export function Pill({
  tone = "neutral", dot, children, className,
}: { tone?: PillTone; dot?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cx("ga-pill", tone !== "neutral" && `ga-pill--${tone}`, className)}>
      {dot && <span className="ga-pill__dot" aria-hidden />}
      {children}
    </span>
  );
}

// ------------------------------------------------------------------- severity

export type SevLevel = "none" | "low" | "moderate" | "high" | "critical";

/** Shared by the plant map, the ranked losses and the MACC bars. */
export function Sev({ level, children }: { level: SevLevel; children?: ReactNode }) {
  return (
    <span className={cx("ga-sev", `ga-sev--${level}`)}>
      <span className="ga-sev__mark" aria-hidden />
      {children ?? level}
    </span>
  );
}

// ---------------------------------------------------------------------- field

export interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "children"> {
  label: string;
  /** Help text, or the error when `state` is `error`. */
  note?: string;
  state?: Async;
  required?: boolean;
  force?: "hover" | "focus" | "active";
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, note, state = "idle", required, force, id, className, ...rest },
  ref,
) {
  const auto = id ?? `f-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const noteId = note ? `${auto}-note` : undefined;
  return (
    <div
      className={cx("ga-field", className)}
      data-state={state === "idle" ? undefined : state}
    >
      <label className="ga-field__label" htmlFor={auto}>
        {label}
        {required && <span className="ga-field__req" aria-hidden>*</span>}
      </label>
      <div style={{ position: "relative" }}>
        <input
          ref={ref}
          id={auto}
          className={cx("ga-input", force && `is-${force}`)}
          aria-invalid={state === "error" || undefined}
          aria-describedby={noteId}
          aria-busy={state === "loading" || undefined}
          required={required}
          {...rest}
        />
        {state === "loading" && (
          <span
            className="ga-skel"
            aria-hidden
            style={{
              position: "absolute", inset: "0.5rem 0.75rem",
              borderRadius: "var(--ga-radius-chip)",
            }}
          />
        )}
      </div>
      {note && (
        <p id={noteId} className="ga-field__note" role={state === "error" ? "alert" : undefined}>
          {note}
        </p>
      )}
    </div>
  );
});

// ------------------------------------------------------------------------ kbd

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="ga-kbd">{children}</kbd>;
}

// ------------------------------------------------------------------- skeleton

/** A block that mirrors what will replace it. Width and height are the caller's. */
export function Skeleton({
  w = "100%", h = "1rem", r, className,
}: { w?: number | string; h?: number | string; r?: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx("ga-skel", className)}
      style={{ display: "block", width: w, height: h, borderRadius: r }}
    />
  );
}

// -------------------------------------------------------------- empty / error

/**
 * An empty state says what is missing and how to supply it. It never shows
 * example rows — a table of plausible fake data is the fastest way to lose an
 * operator's trust in every real number on the screen.
 */
export function Empty({
  icon: Ico, title, children, action,
}: { icon: Icon; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="ga-state">
      <span className="ga-state__icon"><Ico size={20} aria-hidden /></span>
      <h3 className="ga-state__title">{title}</h3>
      <p className="ga-state__body">{children}</p>
      {action}
    </div>
  );
}

/** An error state always offers the retry. A dead end is not a state. */
export function ErrorState({
  icon: Ico, title, children, onRetry,
}: { icon: Icon; title: string; children: ReactNode; onRetry?: () => void }) {
  return (
    <div className="ga-state ga-state--error" role="alert">
      <span className="ga-state__icon"><Ico size={20} aria-hidden /></span>
      <h3 className="ga-state__title">{title}</h3>
      <p className="ga-state__body">{children}</p>
      {onRetry && (
        <Button variant="stroke" size="sm" onClick={onRetry}>Try again</Button>
      )}
    </div>
  );
}
