import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, ArrowSquareOut, CircleNotch, Paperclip, ShareNetwork, Sparkle,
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
import { post } from "@/api/client";

async function askAdvisor(query: string, topic: string | null): Promise<{ body: string; bullets: string[] }> {
  try {
    const r = await post("/advisor/chat", { query, topic, facility_id: "fac-001" }) as { body: string; bullets: string[] };
    return r;
  } catch {
    return { body: "The assessment server is unavailable. Check that the backend is running.", bullets: [] };
  }
}

interface Msg {
  id: string;
  role: "assistant" | "user";
  body: string;
  bullets?: string[];
  pickUnits?: boolean;
  graphic?: PlantUnit;
  loading?: boolean;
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

function Landing({
  onStart, onChat,
}: { onStart: (t: Topic) => void; onChat: (text?: string) => void }) {
  const [draft, setDraft] = useState("");
  return (
    <div className="fig-card flex min-h-[calc(100vh-8rem)] flex-col items-center px-6 py-12">
      <Sparkle size={48} weight="fill" className="text-brand-500" />
      <h2 className="mt-6 text-center text-[32px] font-medium tracking-tight text-black">
        The assessment can answer this
      </h2>
      <p className="mt-2 max-w-xl text-center text-[14px] text-ui-muted">
        Four entry points into retrieved and computed content. A language model may compose a sentence around them. It may not produce a figure.
      </p>
      <div className="mt-10 grid w-full max-w-5xl gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {TOPICS.map((t) => (
          <article key={t.id} className="flex flex-col overflow-hidden rounded-xl border border-neutral-300 bg-white">
            <div className="bg-gradient-to-b from-ui-tint to-white px-4 pb-6 pt-8">
              <h3 className="text-center text-[16px] font-medium text-brand-600">{t.title}</h3>
            </div>
            <div className="flex flex-1 flex-col gap-4 border-t border-neutral-200 p-4">
              <p className="flex-1 text-[12px] leading-[1.55] text-ui-muted">{t.blurb}</p>
              <Button variant="primary" size="small" className="w-full gap-2" onClick={() => onStart(t.id)}>
                Generate <ArrowRight size={14} />
              </Button>
            </div>
          </article>
        ))}
      </div>
      <Composer
        value={draft}
        onChange={setDraft}
        placeholder="Is there anything I could help?"
        onSend={() => onChat(draft)}
      />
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
  const [msgs, setMsgs] = useState<Msg[]>(() => seed(initialTopic, units));
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const seeded = useRef(false);
  const topicSeeded = useRef(false);

  useEffect(() => {
    if (topicSeeded.current || (initialTopic !== "circular" && initialTopic !== "compliance")) return;
    topicSeeded.current = true;
    const topic = TOPICS.find((t) => t.id === initialTopic);
    if (!topic) return;
    askAdvisor(topic.prompt, initialTopic).then((reply) => {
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
    askAdvisor(initialPrompt, initialTopic).then((reply) => {
      setMsgs((m) => m.map((msg) => msg.id === loadId ? { ...msg, ...reply, loading: false } : msg));
    });
  }, [initialPrompt, initialTopic, units]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setDraft("");
    const uid = `u-${msgs.length}`;
    const loadId = `a-${msgs.length}`;
    setMsgs((m) => [
      ...m,
      { id: uid, role: "user", body: trimmed },
      { id: loadId, role: "assistant", body: "", loading: true },
    ]);
    const reply = await askAdvisor(trimmed, initialTopic);
    setMsgs((m) => m.map((msg) => msg.id === loadId ? { ...msg, ...reply, loading: false } : msg));
  };

  const pick = (unit: PlantUnit) => {
    const g = graphicFor(unit);
    setMsgs((m) => [
      ...m,
      { id: `u-${m.length}`, role: "user", body: unit.label },
      { id: `a-${m.length}`, role: "assistant", body: g.body, bullets: g.bullets, graphic: unit },
    ]);
  };

  const share = async () => {
    const text = msgs.map((m) => `${m.role === "user" ? "You" : "Advisor"}: ${m.body}`).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch { /* ignore */ }
  };

  return (
    <div className="fig-card flex min-h-[calc(100vh-8rem)] flex-col">
      <div className="flex items-center gap-3 border-b border-neutral-200 px-5 py-4">
        <button type="button" onClick={onBack} className="fig-iconbtn-sm" aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <h2 className="text-[18px] font-medium text-black">Circular Advisor</h2>
        <Button variant="primary" size="small" className="ml-auto gap-2" onClick={share}>
          <ShareNetwork size={14} /> Share
        </Button>
      </div>
      <div ref={scroller} className="flex-1 space-y-6 overflow-y-auto px-5 py-6">
        {msgs.map((m) => (
          <Bubble key={m.id} msg={m} onPick={pick} onOpen={(u) => navigate(`/plant-flow#${u.id}`)} onReport={(u) => navigate(`/reports?unit=${u.id}`)} />
        ))}
        {files.length > 0 && (
          <p className="text-[12px] text-ui-muted">Attached this session: {files.join(", ")}. Files are not parsed into the current().</p>
        )}
      </div>
      <Composer
        value={draft}
        onChange={setDraft}
        placeholder="Search Everything ..."
        onSend={() => send(draft)}
        onAttach={(name) => setFiles((f) => [...f, name])}
      />
    </div>
  );
}

function seed(topic: Topic | null, _units: PlantUnit[]): Msg[] {
  if (topic === "graphic") {
    return [{
      id: "a0",
      role: "assistant",
      body: `Sure — I can open the machine graphic. ${unitPickerText()}`,
      pickUnits: true,
    }];
  }
  if (topic === "maintenance") {
    const r = maintenanceFor();
    return [{ id: "a0", role: "assistant", body: r.body, bullets: r.bullets, pickUnits: true }];
  }
  if (topic === "findings") {
    const r = findingsText();
    return [{ id: "a0", role: "assistant", body: r.body, bullets: r.bullets }];
  }
  if (topic === "optimize") {
    const r = optimizeText();
    return [{ id: "a0", role: "assistant", body: r.body, bullets: r.bullets }];
  }
  if (topic === "circular" || topic === "compliance") {
    return [{ id: "a0", role: "assistant", body: "", loading: true }];
  }
  return [{
    id: "a0",
    role: "assistant",
    body: `I only speak from the ${current().facility.name} assessment. Ask about a unit, a finding, circular interventions, or compliance.`,
    pickUnits: true,
  }];
}

function Bubble({
  msg, onPick, onOpen, onReport,
}: {
  msg: Msg;
  onPick: (u: PlantUnit) => void;
  onOpen: (u: PlantUnit) => void;
  onReport: (u: PlantUnit) => void;
}) {
  if (msg.role === "user") {
    return (
      <div className="flex justify-end gap-3">
        <div className="rounded-xl bg-neutral-100 px-4 py-2 text-[14px] text-black">{msg.body}</div>
        <span className="grid size-9 place-items-center rounded-full bg-[#C6EDE5] text-[11px] font-semibold text-success-700">AM</span>
      </div>
    );
  }
  const units = unitsFromAssessment();
  return (
    <div className="flex max-w-xl gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ui-tint text-brand-600">
        <Sparkle size={16} weight="fill" />
      </span>
      <div className="min-w-0 flex-1 rounded-xl border border-neutral-200 bg-white p-4">
        {msg.loading ? (
          <span className="flex items-center gap-2 text-[13px] text-ui-muted">
            <CircleNotch size={14} className="animate-spin" /> Thinking…
          </span>
        ) : (
          <p className="text-[14px] leading-[1.6] text-black">{msg.body}</p>
        )}
        {msg.pickUnits && (
          <ul className="mt-3 space-y-2">
            {units.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  onClick={() => onPick(u)}
                  className="flex w-full items-center justify-between rounded-lg bg-ui-tint px-3 py-2 text-left text-[13px] font-medium text-brand-600 hover:bg-brand-50"
                >
                  {u.label} · {u.name}
                  <ArrowSquareOut size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {msg.bullets && msg.bullets.length > 0 && (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-[13px] text-black">
            {msg.bullets.map((b) => <li key={b}>{b}</li>)}
          </ul>
        )}
        {msg.graphic && (
          <div className="mt-4 rounded-xl bg-neutral-50 p-3">
            <div className="mb-2 flex items-center justify-between text-[12px] text-ui-muted">
              <span>Register graphic · {msg.graphic.label}</span>
              <button type="button" className="inline-flex items-center gap-1 text-brand-600" onClick={() => onReport(msg.graphic!)}>
                View Full
              </button>
            </div>
            <button type="button" onClick={() => onOpen(msg.graphic!)} className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-6 text-[13px] text-ui-muted hover:border-brand-200">
              {msg.graphic.name} · {msg.graphic.kwhDisplay} · open on Plant Flow
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Composer({
  value, onChange, onSend, placeholder, onAttach,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  placeholder: string;
  onAttach?: (name: string) => void;
}) {
  const file = useRef<HTMLInputElement>(null);
  return (
    <div className="mt-auto w-full max-w-3xl self-center px-4 pb-6 pt-4">
      <div className="rounded-xl border border-neutral-300 bg-white p-3">
        <div className="flex items-center gap-2">
          <Sparkle size={16} className="text-brand-500" />
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") onSend(); }}
            placeholder={placeholder}
            className="h-10 min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-ui-muted"
          />
          <button type="button" onClick={onSend} className="grid size-8 place-items-center rounded-full bg-neutral-100 text-black hover:bg-neutral-200" aria-label="Send">
            <ArrowRight size={14} />
          </button>
        </div>
        <div className="mt-2">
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
            className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-2 py-1 text-[12px] text-neutral-700 hover:bg-neutral-50"
          >
            <Paperclip size={14} /> Attach Files
          </button>
        </div>
      </div>
    </div>
  );
}
