import { useState } from "react";
import { ArrowLeft, CheckCircle, CircleNotch, Sparkle, Warning } from "@phosphor-icons/react";

import { FigModal } from "@/components/dashboard/FigModal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ApiError } from "@/api/client";
import { runEsgAnalysis, type EsgAnalysis, type EsgAnswers, type EsgScheme } from "@/api/esg";

const DEFAULT_ANSWERS: EsgAnswers = {
  product: "Aluminium castings",
  process: "Induction melting, holding furnace, compressed-air machining",
  state: "Gujarat",
  enterprise: "small",
  turnoverCr: null,
  investmentCr: null,
  exportsEu: false,
  energyAudit: "none",
  udyam: true,
  listed: false,
  iso: "none",
  fuelUse: "none",
};

const field = "h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-[14px] outline-none focus:border-brand-600";
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

const STATUS: Record<EsgScheme["status"], { label: string; cls: string }> = {
  eligible: { label: "Eligible", cls: "bg-emerald-50 text-emerald-700" },
  likely: { label: "Likely — audit needed", cls: "bg-amber-50 text-amber-700" },
  opportunity: { label: "Opportunity", cls: "bg-brand-50 text-brand-700" },
  compliance: { label: "Compliance", cls: "bg-neutral-100 text-neutral-700" },
  review: { label: "Check", cls: "bg-neutral-100 text-neutral-600" },
  not_applicable: { label: "Not applicable", cls: "bg-neutral-100 text-neutral-400" },
};

export function EsgAnalysisModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [answers, setAnswers] = useState<EsgAnswers>(DEFAULT_ANSWERS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EsgAnalysis | null>(null);

  const set = <K extends keyof EsgAnswers>(k: K, v: EsgAnswers[K]) => setAnswers((a) => ({ ...a, [k]: v }));

  const run = async () => {
    setBusy(true); setError(null);
    try {
      setResult(await runEsgAnalysis(answers));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "The backend did not answer.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <FigModal open={open} onClose={onClose} labelledBy="esg-ai-title" width={result ? 760 : 620}>
      {result ? (
        <Results r={result} onBack={() => setResult(null)} onClose={onClose} />
      ) : (
        <div className="flex flex-col gap-4">
          <div>
            <h2 id="esg-ai-title" className="flex items-center gap-2 text-[20px] font-medium text-black">
              <Sparkle size={18} weight="fill" className="text-brand-600" /> AI analysis
            </h2>
            <p className="mt-1 text-[14px] text-ui-muted">
              A few questions the assessment cannot answer on its own. Scores and rupee figures come from the rules engine and your latest assessment; the AI only writes the narrative.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-[13px] font-medium">What do you make?</span>
              <input value={answers.product} onChange={(e) => set("product", e.target.value)} placeholder="e.g. Aluminium die castings, brass fittings" className={field} />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-[13px] font-medium">Main processes on the shop floor</span>
              <input value={answers.process} onChange={(e) => set("process", e.target.value)} placeholder="Melting, holding, machining, heat treatment…" className={field} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium">State</span>
              <input value={answers.state} onChange={(e) => set("state", e.target.value)} className={field} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium">Enterprise size</span>
              <select value={answers.enterprise} onChange={(e) => set("enterprise", e.target.value as EsgAnswers["enterprise"])} className={field}>
                <option value="micro">Micro (invest &lt; ₹1 Cr)</option>
                <option value="small">Small (invest &lt; ₹10 Cr)</option>
                <option value="medium">Medium (invest &lt; ₹50 Cr)</option>
                <option value="large">Large</option>
                <option value="unsure">Not sure</option>
              </select>
            </label>
            {answers.enterprise === "unsure" && (
              <>
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium">Plant &amp; machinery investment (₹ Cr)</span>
                  <input inputMode="decimal" value={answers.investmentCr ?? ""} onChange={(e) => set("investmentCr", e.target.value ? Number(e.target.value) : null)} className={field} />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium">Annual turnover (₹ Cr)</span>
                  <input inputMode="decimal" value={answers.turnoverCr ?? ""} onChange={(e) => set("turnoverCr", e.target.value ? Number(e.target.value) : null)} className={field} />
                </label>
              </>
            )}
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium">Energy audit</span>
              <select value={answers.energyAudit} onChange={(e) => set("energyAudit", e.target.value as EsgAnswers["energyAudit"])} className={field}>
                <option value="none">None yet</option>
                <option value="walkthrough">Walk-through audit (GEDA)</option>
                <option value="bee">BEE-certified audit</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium">ISO certification</span>
              <select value={answers.iso} onChange={(e) => set("iso", e.target.value as EsgAnswers["iso"])} className={field}>
                <option value="none">None</option>
                <option value="14001">ISO 14001</option>
                <option value="50001">ISO 50001</option>
                <option value="both">Both</option>
              </select>
            </label>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {([
              ["udyam", "Udyam-registered MSME"],
              ["exportsEu", "Exports to the EU"],
              ["listed", "SEBI-listed company"],
            ] as const).map(([k, label]) => (
              <label key={k} className="flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2.5 text-[13px]">
                <input type="checkbox" checked={answers[k]} onChange={(e) => set(k, e.target.checked)} className="size-4 accent-brand-600" />
                {label}
              </label>
            ))}
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-danger/30 bg-danger-50 px-3 py-2 text-[13px] text-danger">{error}</p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="stroke" size="small" onClick={onClose} disabled={busy}>Cancel</Button>
            <Button variant="primary" size="small" onClick={() => void run()} disabled={busy || !answers.product.trim()}>
              {busy ? <span className="inline-flex items-center gap-2"><CircleNotch size={14} className="animate-spin" /> Analysing…</span> : "Run analysis"}
            </Button>
          </div>
        </div>
      )}
    </FigModal>
  );
}

function Results({ r, onBack, onClose }: { r: EsgAnalysis; onBack: () => void; onClose: () => void }) {
  const best = r.best;
  const overall = r.scores.overall;
  const tone = overall >= 70 ? "#16a34a" : overall >= 45 ? "#d97706" : "#dc2626";
  const cash = best ? (best.supportInr ?? 0) + (best.extraInr ?? 0) : 0;
  const others = r.schemes.filter((s) => s.key !== best?.key);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="esg-ai-title" className="flex items-center gap-2 text-[20px] font-medium text-black">
            <Sparkle size={18} weight="fill" className="text-brand-600" /> ESG analysis
          </h2>
          <p className="mt-1 text-[14px] leading-relaxed text-ui-muted">{r.summary}</p>
        </div>
        <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider",
          r.source === "gemini" ? "bg-brand-50 text-brand-700" : "bg-neutral-100 text-neutral-500")}>
          {r.source === "gemini" ? "Gemini narrative · rules figures" : "Rules only"}
        </span>
      </div>

      <div className="grid gap-4 rounded-xl border border-neutral-200 p-4 sm:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center justify-center">
          <div className="relative size-24">
            <svg viewBox="0 0 96 96" className="-rotate-90 size-full">
              <circle cx="48" cy="48" r="40" fill="none" stroke="#F3F4F6" strokeWidth="10" />
              <circle cx="48" cy="48" r="40" fill="none" stroke={tone} strokeWidth="10" strokeDasharray={`${251.2 * (overall / 100)} 251.2`} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[22px] font-bold leading-none" style={{ color: tone }}>{overall}</span>
              <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-widest text-neutral-400">overall</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          {r.scores.pillars.map((p) => (
            <div key={p.key}>
              <div className="flex items-baseline justify-between text-[12px]">
                <span className="font-medium text-black">{p.label}</span>
                <span className="font-semibold tabular-nums text-black">{p.score}</span>
              </div>
              <div className="mt-1 h-1.5 w-full rounded-full bg-neutral-100">
                <div className="h-full rounded-full bg-brand-600" style={{ width: `${p.score}%` }} />
              </div>
              <p className="mt-1 text-[11px] text-neutral-500">{p.basis.join(" · ")}</p>
            </div>
          ))}
        </div>
      </div>

      {best ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-emerald-700">Best scheme for this unit</p>
              <h3 className="mt-1 text-[17px] font-semibold text-black">{best.name}</h3>
              <p className="text-[12px] text-neutral-600">{best.authority} · {best.window}</p>
            </div>
            <div className="text-right">
              <p className="text-[22px] font-bold leading-none text-emerald-700">{cash ? inr(cash) : "Debt"}</p>
              <p className="mt-1 max-w-[260px] text-[11px] text-neutral-500">{best.supportText}</p>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5">
            {(r.whyBest.length ? r.whyBest : best.why).map((w, i) => (
              <li key={i} className="flex gap-2 text-[13px] text-neutral-800"><CheckCircle size={15} weight="fill" className="mt-0.5 shrink-0 text-emerald-600" />{w}</li>
            ))}
          </ul>
          {best.requires.length > 0 && (
            <p className="mt-3 text-[12px] text-neutral-600"><span className="font-medium">Requires:</span> {best.requires.join(" · ")}</p>
          )}
          <p className="mt-1 text-[12px] text-neutral-600"><span className="font-medium">Apply:</span> {best.apply}</p>
        </div>
      ) : (
        <p className="rounded-xl border border-neutral-200 p-4 text-[13px] text-neutral-600">No grant is eligible on these answers.</p>
      )}

      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-neutral-400">All schemes, ranked</p>
        <div className="divide-y divide-neutral-100 rounded-xl border border-neutral-200">
          {others.map((s) => (
            <div key={s.key} className="flex flex-wrap items-start justify-between gap-2 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-black">{s.name} <span className="font-normal text-neutral-400">· {s.authority}</span></p>
                <p className="text-[12px] text-neutral-500">{s.why[0]}</p>
              </div>
              <div className="flex items-center gap-2">
                {s.supportInr != null && s.status !== "not_applicable" && (
                  <span className="text-[13px] font-semibold tabular-nums text-black">{inr(s.supportInr + (s.extraInr ?? 0))}{s.type === "loan" ? "/yr" : ""}</span>
                )}
                <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", STATUS[s.status].cls)}>{STATUS[s.status].label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-neutral-400">Gaps to close</p>
          <ul className="space-y-1.5">
            {r.gaps.length ? r.gaps.map((g, i) => (
              <li key={i} className="flex gap-2 text-[12px] text-neutral-700"><Warning size={14} weight="fill" className="mt-0.5 shrink-0 text-amber-500" />{g}</li>
            )) : <li className="text-[12px] text-neutral-500">Nothing outstanding.</li>}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-neutral-400">Next steps</p>
          <ol className="space-y-1.5">
            {r.nextSteps.map((s, i) => (
              <li key={i} className="flex gap-2 text-[12px] text-neutral-700"><span className="w-4 shrink-0 font-semibold tabular-nums text-brand-600">{i + 1}.</span>{s}</li>
            ))}
          </ol>
        </div>
      </div>

      <p className="text-[11px] text-neutral-400">
        Figures: engine assessment ({Number(r.figures.billedKwh).toLocaleString("en-IN")} kWh billed, SEC {String(r.figures.secValue)} kWh/t). Rules: knowledge/subsidies_india.md, knowledge/esg_compliance.md. Confirm caps and windows with the issuing authority before filing.
      </p>

      <div className="flex justify-between gap-2 pt-1">
        <Button variant="ghost" size="small" onClick={onBack}><ArrowLeft size={14} /> Change answers</Button>
        <Button variant="primary" size="small" onClick={onClose}>Done</Button>
      </div>
    </div>
  );
}
