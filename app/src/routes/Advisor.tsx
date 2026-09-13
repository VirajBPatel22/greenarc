import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, ArrowsCounterClockwise, ArrowSquareOut, Certificate,
  ChartBar, Check, CircleNotch, Factory, GearFine, Graph, Hammer,
  Paperclip, PlusCircle, ShareNetwork, Sparkle,
} from "@phosphor-icons/react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  TOPICS, findingsText, graphicFor, maintenanceFor, optimizeText,
  unitPickerText, type Topic,
} from "@/data/advisor";
import { unitsFromAssessment, type PlantUnit } from "@/data/plant";
import { useAssessment } from "@/api/assessment";
import { current } from "@/data/assessment";
import { post, ApiError } from "@/api/client";
import { planStore, putPlan, refreshPlan } from "@/api/plan";
import { employeesStore } from "@/api/workspace";
import type { PlanTask } from "@/data/plan";

type AdvisorReply = { body: string; bullets: string[]; askUser?: string | null; source?: string };
type HistoryItem = { role: "user" | "assistant"; content: string };

/** Cut on a word boundary, never mid-word. */
function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), 40))}…`;
}

const ACTION_WORDS = /\b(should|apply|file|replace|install|repair|fix|upgrade|switch|insulate|retrofit|recover|reduce|schedule|commission)\b/i;

/** Turn an advisor reply into a board card: the recommending sentence as title, the rest as body. */
async function addToPlan(msg: Msg, question: string | null, unitId: string | null): Promise<PlanTask> {
  const existing = planStore.get() ?? (await refreshPlan().then(() => planStore.get() ?? []));
  const text = (msg.body || "").trim();
  const sentences = text.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
  const action = sentences.find((x) => ACTION_WORDS.test(x))
    ?? msg.bullets?.find((x) => ACTION_WORDS.test(x))
    ?? (question && question.length > 12 ? question : null)
    ?? sentences[0] ?? msg.bullets?.[0] ?? "Advisor recommendation";
  const title = clip(action.replace(/^(you|we) (should|could|can)\s+/i, (m) => m.slice(m.indexOf(" ") + 1)).replace(/^\w/, (c) => c.toUpperCase()), 90);
  const rest = [text, ...(msg.bullets ?? []).map((b) => `• ${b}`)].filter(Boolean).join("\n").slice(0, 700);
  const due = new Date(); due.setDate(due.getDate() + 30);
  const assignee = employeesStore.get()[0]?.id ?? "";
  const a = current();
  const task: PlanTask = {
    id: `user-${Date.now()}`,
    title,
    deviceId: unitId ?? msg.graphic?.id ?? a.facility.id,
    body: rest || "Added from the Circular Advisor.",
    column: "progress",
    due: due.toISOString().slice(0, 10),
    assigneeId: assignee,
    source: "user",
  };
  putPlan([...existing, task]);
  return task;
}

async function askAdvisor(
  query: string,
  topic: string | null,
  history: HistoryItem[] = [],
  useSearch = false,
): Promise<AdvisorReply> {
  try {
    const r = await post("/advisor/chat", {
      query,
      topic,
      facility_id: "fac-001",
      history,
      use_search: useSearch,
    }) as AdvisorReply;
    return r;
  } catch (err) {
    if (err instanceof ApiError) {
      const detail = err.message ?? "";
      if (err.status === 429 || detail.includes("429") || detail.toLowerCase().includes("quota")) {
        return { body: "AI quota limit reached — please wait a moment and try again.", bullets: [] };
      }
    }
    return { body: "The assessment server is unavailable. Check that the backend is running.", bullets: [] };
  }
}

interface Msg {
  id: string;
  role: "assistant" | "user";
  body: string;
  bullets?: string[];
  askUser?: string | null;
  pickUnits?: boolean;
  graphic?: PlantUnit;
  loading?: boolean;
  source?: string;
}

export default function Advisor() {
  const [params, setParams] = useSearchParams();
  const topic = (params.get("topic") as Topic | null);
  const inChat = topic != null || params.get("chat") === "1";

  return (
    <DashboardLayout
      title="Circular Advisor"
      subtitle="Composes around the assessment · never originates a figure"
    >
      {inChat ? (
        <Chat
          initialTopic={topic}
          initialPrompt={params.get("q")}
          onBack={() => setParams({})}
        />
      ) : (
        <Landing
          onStart={(t) => setParams({ topic: t })}
          onChat={(text) => setParams(text ? { chat: "1", q: text } : { chat: "1" })}
        />
      )}
    </DashboardLayout>
  );
}

const TOPIC_META: Record<Topic, { icon: typeof Sparkle; color: string; bg: string; border: string; badge?: string }> = {
  graphic:     { icon: Factory,                color: "text-slate-700",   bg: "bg-slate-50",   border: "border-slate-200" },
  maintenance: { icon: Hammer,                 color: "text-orange-700",  bg: "bg-orange-50",  border: "border-orange-200" },
  findings:    { icon: Graph,                  color: "text-violet-700",  bg: "bg-violet-50",  border: "border-violet-200" },
  optimize:    { icon: GearFine,               color: "text-amber-700",   bg: "bg-amber-50",   border: "border-amber-200" },
  circular:    { icon: ArrowsCounterClockwise, color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", badge: "AI" },
  compliance:  { icon: Certificate,            color: "text-rose-700",    bg: "bg-rose-50",    border: "border-rose-200",    badge: "AI" },
};

function Landing({
  onStart, onChat,
}: { onStart: (t: Topic) => void; onChat: (text?: string) => void }) {
  const [draft, setDraft] = useState("");

  return (
    <div className="fig-card">
      {/* Hero */}
      <div className="flex flex-col items-center border-b border-neutral-100 px-6 py-8">
        <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-gradient-to-b from-brand-600 to-brand-400">
          <Sparkle size={22} weight="fill" className="text-white" />
        </div>
        <h2 className="text-center text-[26px] font-semibold tracking-tight text-black">
          Circular Advisor
        </h2>
        <p className="mt-1.5 max-w-md text-center text-[13px] leading-relaxed text-ui-muted">
          Every figure is retrieved from the facility assessment — not generated. Knowledge base covers subsidies, ESG, circular economy, and energy tech.
        </p>
        <div className="mt-5 w-full max-w-xl">
          <div className="flex items-center gap-3 rounded-2xl border border-neutral-300 bg-white px-4 py-3 shadow-sm focus-within:border-brand-400">
            <Sparkle size={16} className="shrink-0 text-brand-500" weight="fill" />
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && draft.trim()) onChat(draft); }}
              placeholder="Ask about subsidies, circular loops, machines, emissions…"
              className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-neutral-400"
            />
            <button
              type="button"
              onClick={() => { if (draft.trim()) onChat(draft); }}
              disabled={!draft.trim()}
              className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-30"
            >
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="px-6 py-6">
        <div className="mb-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-600">
            <Sparkle size={9} weight="fill" /> AI · assessment-grounded
          </span>
          <div className="h-px flex-1 bg-neutral-100" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {TOPICS.map((t) => {
            const meta = TOPIC_META[t.id];
            const Ico = meta.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onStart(t.id)}
                className={`group flex flex-col items-start rounded-xl border bg-white p-4 text-left transition-all hover:shadow-sm ${meta.border}`}
              >
                <div className="mb-3 flex w-full items-start justify-between">
                  <span className={`grid size-9 place-items-center rounded-xl ${meta.bg} ${meta.color}`}>
                    <Ico size={18} weight="duotone" />
                  </span>
                  {meta.badge && (
                    <span className="rounded-full bg-brand-50 px-1.5 py-0.5 text-[9px] font-bold text-brand-600">{meta.badge}</span>
                  )}
                </div>
                <p className="text-[13px] font-semibold text-black">{t.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-ui-muted">{t.blurb}</p>
                <div className={`mt-3 flex items-center gap-1 text-[11px] font-medium ${meta.color}`}>
                  Start <ArrowRight size={11} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Chat({
  initialTopic, initialPrompt, onBack,
}: { initialTopic: Topic | null; initialPrompt: string | null; onBack: () => void }) {
  const navigate = useNavigate();
  const a = useAssessment();
  const units = useMemo(() => unitsFromAssessment(a), [a]);
  const scroller = useRef<HTMLDivElement>(null);
  const composerInputRef = useRef<HTMLInputElement>(null);
  const [msgs, setMsgs] = useState<Msg[]>(() => seed(initialTopic, units));
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const seeded = useRef(false);
  const topicSeeded = useRef(false);

  // Build conversation history for API (last 8 turns excluding loading states)
  const getHistory = (currentMsgs: Msg[]): HistoryItem[] =>
    currentMsgs
      .filter((m) => !m.loading && m.body)
      .slice(-8)
      .map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.role === "assistant"
          ? [m.body, ...(m.bullets ?? []).map((b) => `• ${b}`)].join("\n")
          : m.body,
      }));

  useEffect(() => {
    if (topicSeeded.current || !initialTopic || initialTopic === "graphic") return;
    topicSeeded.current = true;
    const topicDef = TOPICS.find((t) => t.id === initialTopic);
    if (!topicDef) return;
    askAdvisor(topicDef.prompt, initialTopic, []).then((reply) => {
      setMsgs((m) => m.map((msg) => msg.id === "a0" ? { ...msg, ...reply, loading: false } : msg));
    });
  }, [initialTopic]);

  useEffect(() => {
    if (seeded.current || !initialPrompt?.trim()) return;
    seeded.current = true;
    const loadId = `a-q-load`;
    setMsgs((m) => [
      ...m,
      { id: "u-q", role: "user", body: initialPrompt },
      { id: loadId, role: "assistant", body: "", loading: true },
    ]);
    askAdvisor(initialPrompt, initialTopic, []).then((reply) => {
      setMsgs((m) => m.map((msg) => msg.id === loadId ? { ...msg, ...reply, loading: false } : msg));
    });
  }, [initialPrompt, initialTopic, units]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const [useSearch, setUseSearch] = useState(false);
  const [added, setAdded] = useState<Record<string, string>>({});   // msg id → task id
  const [toast, setToast] = useState<string | null>(null);

  const handleAddToPlan = async (m: Msg) => {
    try {
      const idx = msgs.findIndex((x) => x.id === m.id);
      const question = idx > 0 ? msgs.slice(0, idx).reverse().find((x) => x.role === "user")?.body ?? null : null;
      const task = await addToPlan(m, question, m.graphic?.id ?? null);
      setAdded((x) => ({ ...x, [m.id]: task.id }));
      setToast(`Added "${task.title}" to the action plan`);
      setTimeout(() => setToast(null), 3500);
    } catch {
      setToast("Could not add to the action plan");
      setTimeout(() => setToast(null), 3500);
    }
  };

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setDraft("");
    const uid = `u-${msgs.length}`;
    const loadId = `a-${msgs.length}`;
    const history = getHistory(msgs);
    setMsgs((m) => [
      ...m,
      { id: uid, role: "user", body: trimmed },
      { id: loadId, role: "assistant", body: "", loading: true },
    ]);
    const reply = await askAdvisor(trimmed, initialTopic, history, useSearch);
    setMsgs((m) => m.map((msg) => msg.id === loadId ? { ...msg, ...reply, loading: false } : msg));
  };

  const pick = async (unit: PlantUnit) => {
    const uid = `u-${msgs.length}`;
    const loadId = `a-${msgs.length}`;
    const history = getHistory(msgs);
    setMsgs((m) => [
      ...m,
      { id: uid, role: "user", body: `Tell me about ${unit.label}` },
      { id: loadId, role: "assistant", body: "", loading: true, graphic: unit },
    ]);
    const reply = await askAdvisor(
      `Analyse this specific machine: ${unit.label} (${unit.type}, ${unit.location}). ` +
      `What is its energy standing, what is the top improvement, and what is the saving?`,
      "optimize",
      history,
    );
    setMsgs((m) => m.map((msg) => msg.id === loadId ? { ...msg, ...reply, loading: false } : msg));
  };

  const share = async () => {
    const text = msgs.map((m) => `${m.role === "user" ? "You" : "Advisor"}: ${m.body}`).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch { /* ignore */ }
  };

  const topicMeta = initialTopic ? TOPICS.find((t) => t.id === initialTopic) : null;

  return (
    <div className="fig-card flex min-h-[calc(100vh-8rem)] flex-col">
      <div className="flex items-center gap-3 border-b border-neutral-200 px-5 py-4">
        <button type="button" onClick={onBack} className="fig-iconbtn-sm" aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-semibold text-black">
            {topicMeta ? topicMeta.label : "Circular Advisor"}
          </h2>
          <p className="text-[11px] text-ui-muted">Grounded in assessment · never originates a figure</p>
        </div>
        <button
          type="button"
          onClick={() => setUseSearch((v) => !v)}
          title={useSearch ? "Web search ON — disable" : "Enable web search for live scheme data"}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${useSearch ? "border-brand-400 bg-ui-tint text-brand-700" : "border-neutral-200 text-ui-muted hover:border-neutral-300 hover:text-black"}`}
        >
          <ChartBar size={13} /> {useSearch ? "Web search on" : "Web search"}
        </button>
        <Button variant="primary" size="small" className="gap-2" onClick={share}>
          <ShareNetwork size={14} /> Copy
        </Button>
      </div>
      <div ref={scroller} className="flex-1 space-y-6 overflow-y-auto px-5 py-6">
        {msgs.map((m) => (
          <Bubble
            key={m.id}
            msg={m}
            onPick={pick}
            onOpen={(u) => navigate(`/plant-flow#${u.id}`)}
            onReport={(u) => navigate(`/reports?unit=${u.id}`)}
            onSend={send}
            onPrefill={(text) => {
              setDraft(text);
              setTimeout(() => composerInputRef.current?.focus(), 50);
            }}
            onAddToPlan={handleAddToPlan}
            added={Boolean(added[m.id])}
          />
        ))}
        {toast && (
          <div className="sticky bottom-2 z-10 flex justify-center">
            <button type="button" onClick={() => navigate("/action-plan")} className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-[12px] font-medium text-black shadow-lg hover:border-brand-300">
              <Check size={13} weight="bold" className="text-success-700" /> {toast} · <span className="text-brand-600">Open board</span>
            </button>
          </div>
        )}
        {files.length > 0 && (
          <p className="text-[12px] text-ui-muted">Attached this session: {files.join(", ")}.</p>
        )}
      </div>
      <Composer
        value={draft}
        onChange={setDraft}
        inputRef={composerInputRef}
        placeholder="Ask about machines, subsidies, circular loops, compliance…"
        onSend={() => send(draft)}
        onAttach={(name) => setFiles((f) => [...f, name])}
        useSearch={useSearch}
        onToggleSearch={() => setUseSearch((v) => !v)}
      />
    </div>
  );
}

function seed(topic: Topic | null, _units: PlantUnit[]): Msg[] {
  if (topic === "graphic") {
    return [{
      id: "a0",
      role: "assistant",
      body: `Click a machine below to get an AI-powered analysis of its energy standing and top improvement.`,
      pickUnits: true,
    }];
  }
  // All other topics: show loading state, AI fills it in via useEffect
  return [{ id: "a0", role: "assistant", body: "", loading: true }];
}

function Bubble({
  msg, onPick, onOpen, onReport, onSend, onPrefill, onAddToPlan, added,
}: {
  msg: Msg;
  onPick: (u: PlantUnit) => void;
  onOpen: (u: PlantUnit) => void;
  onReport: (u: PlantUnit) => void;
  onSend: (text: string) => void;
  onPrefill: (text: string) => void;
  onAddToPlan: (m: Msg) => void;
  added: boolean;
}) {
  if (msg.role === "user") {
    return (
      <div className="flex justify-end gap-3">
        <div className="max-w-sm rounded-2xl bg-neutral-100 px-4 py-2.5 text-[14px] text-black leading-relaxed">{msg.body}</div>
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-600 text-[10px] font-bold text-white">YOU</span>
      </div>
    );
  }
  const units = unitsFromAssessment();
  return (
    <div className="flex max-w-2xl gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ui-tint text-brand-600">
        <Sparkle size={15} weight="fill" />
      </span>
      <div className="min-w-0 flex-1 space-y-3 rounded-2xl border border-neutral-200 bg-white p-4">
        {msg.loading ? (
          <span className="flex items-center gap-2 text-[13px] text-ui-muted">
            <CircleNotch size={14} className="animate-spin" /> Thinking…
          </span>
        ) : msg.body ? (
          <p className="text-[14px] leading-[1.65] text-black">{msg.body}</p>
        ) : null}

        {msg.bullets && msg.bullets.length > 0 && (
          <ul className="space-y-1.5">
            {msg.bullets.map((b, i) => (
              <li key={i} className="flex gap-2.5 text-[13px] text-black leading-snug">
                <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-brand-400" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Clarifying question from the model */}
        {msg.askUser && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5">
            <p className="mb-2 text-[12px] font-semibold text-amber-800">Need more info:</p>
            <p className="text-[13px] text-amber-900">{msg.askUser}</p>
            <button
              type="button"
              onClick={() => onPrefill(msg.askUser!)}
              className="mt-2 rounded-lg bg-amber-200 px-3 py-1 text-[12px] font-medium text-amber-900 hover:bg-amber-300"
            >
              Answer this
            </button>
          </div>
        )}

        {msg.pickUnits && (
          <div className="space-y-1.5 pt-1">
            <p className="text-[11px] font-medium uppercase tracking-wide text-ui-muted">Select a machine</p>
            {units.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => onPick(u)}
                className="flex w-full items-center justify-between rounded-xl border border-neutral-200 bg-ui-tint px-3 py-2 text-left text-[13px] font-medium text-brand-700 hover:border-brand-300 hover:bg-brand-50"
              >
                <span>{u.label} <span className="font-normal text-ui-muted">· {u.name}</span></span>
                <ArrowSquareOut size={13} className="shrink-0 text-brand-400" />
              </button>
            ))}
          </div>
        )}

        {msg.graphic && (
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-medium text-ui-muted">{msg.graphic.label} · {msg.graphic.type}</span>
              <button type="button" className="text-[11px] font-medium text-brand-600 hover:underline" onClick={() => onReport(msg.graphic!)}>
                Full report →
              </button>
            </div>
            <button type="button" onClick={() => onOpen(msg.graphic!)} className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-4 text-[13px] text-ui-muted hover:border-brand-200">
              {msg.graphic.name} · {msg.graphic.kwhDisplay} · view in Plant Flow
            </button>
          </div>
        )}

        {!msg.loading && !msg.pickUnits && (msg.body || (msg.bullets && msg.bullets.length > 0)) && (
          <div className="flex items-center justify-between gap-3 border-t border-neutral-100 pt-3">
            <span className="text-[10px] text-neutral-400">
              {msg.source === "nim" ? "Powered by NVIDIA NIM · llama-3.1-nemotron-70b" : "Grounded in the latest assessment"}
            </span>
            <button
              type="button"
              disabled={added}
              onClick={() => onAddToPlan(msg)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors ${added ? "border-success-200 bg-success-50 text-success-700" : "border-brand-200 bg-ui-tint text-brand-700 hover:border-brand-400 hover:bg-brand-50"}`}
            >
              {added ? <><Check size={13} weight="bold" /> On the action plan</> : <><PlusCircle size={13} weight="fill" /> Add to action plan</>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Composer({
  value, onChange, onSend, placeholder, onAttach, useSearch, onToggleSearch, inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  placeholder: string;
  onAttach?: (name: string) => void;
  useSearch?: boolean;
  onToggleSearch?: () => void;
  inputRef?: ReturnType<typeof useRef<HTMLInputElement>>;
}) {
  const file = useRef<HTMLInputElement>(null);
  return (
    <div className="mt-auto w-full max-w-3xl self-center px-4 pb-6 pt-3">
      <div className="rounded-2xl border border-neutral-300 bg-white shadow-sm">
        <div className="flex items-center gap-2 px-4 py-3">
          <Sparkle size={15} className="shrink-0 text-brand-500" weight="fill" />
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(); } }}
            placeholder={placeholder}
            className="min-w-0 flex-1 bg-transparent text-[14px] leading-relaxed outline-none placeholder:text-neutral-400"
          />
          <button
            type="button"
            onClick={onSend}
            disabled={!value.trim()}
            className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-40"
            aria-label="Send"
          >
            <ArrowRight size={14} />
          </button>
        </div>
        <div className="flex items-center gap-2 border-t border-neutral-100 px-4 py-2">
          <input
            ref={file}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onAttach?.(f.name);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => file.current?.click()}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-neutral-500 hover:bg-neutral-50 hover:text-black"
          >
            <Paperclip size={12} /> Attach
          </button>
          {onToggleSearch && (
            <button
              type="button"
              onClick={onToggleSearch}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${useSearch ? "bg-brand-50 text-brand-700" : "text-neutral-500 hover:bg-neutral-50 hover:text-black"}`}
            >
              <ChartBar size={12} /> {useSearch ? "Web search on" : "Web search"}
            </button>
          )}
          <span className="ml-auto text-[10px] text-neutral-400">AI · assessment-grounded</span>
        </div>
      </div>
    </div>
  );
}
