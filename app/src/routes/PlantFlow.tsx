import { useEffect, useMemo, useState, useRef } from "react";
import {
  GitCommit, List, Cursor, Plus, SquaresFour, Trash, ArrowUp, ArrowUpRight, Microphone, Stop, UploadSimple
} from "@phosphor-icons/react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAssessment } from "@/api/assessment";
import { patchLayout, putPipes, putLayout, usePipes, useLayout } from "@/api/layout";
import { fmtInt } from "@/data/assessment";
import { INIT_PIPES, type PlantUnit } from "@/data/plant";
import { resetLayout, useRoster } from "@/data/roster";
import { PlantCanvas } from "@/components/plant/PlantCanvas";
import { DeviceCard } from "@/components/plant/DeviceCard";
import { DeviceFormModal } from "@/components/plant/DeviceFormModal";
import { UnitDetail } from "@/components/plant/UnitDetail";
import { UnitSprite } from "@/components/plant/UnitSprite";

type SortKey = "name" | "demand" | "status";

export default function PlantFlow() {
  const a = useAssessment();
  const roster = useRoster();
  const layout = useLayout();
  const storedPipes = usePipes();
  const pipes = storedPipes ?? INIT_PIPES;
  const [units, setUnits] = useState<PlantUnit[]>(roster);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [mode, setMode] = useState<"select" | "draw">("select");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [form, setForm] = useState<PlantUnit | null | "new">(null);
  const [sort, setSort] = useState<SortKey>("demand");
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isBuildingLayout, setIsBuildingLayout] = useState(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploadingFile(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/v1/intake/layout-from-pdf", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.nodes && data.nodes.length > 0) {
          const newLayout: Record<string, any> = { _custom: { x: 0, y: 0 } };
          const VALID_SPRITES = ["beige", "blue", "cooler", "dryer", "tank"];
          data.nodes.forEach((n: any) => {
            newLayout[n.id] = {
              x: Math.min(Math.max(Number(n.x) || Math.floor(Math.random() * 400) + 100, 50), 600),
              y: Math.min(Math.max(Number(n.y) || Math.floor(Math.random() * 400) + 100, 50), 650),
              label: String(n.label || n.id),
              sprite: VALID_SPRITES.includes(n.sprite) ? n.sprite : "beige",
              typeLabel: n.typeLabel || "Custom unit"
            };
          });
          const newPipes: any[] = [];
          (data.pipes || []).forEach((pair: any, i: number) => {
             if (Array.isArray(pair) && pair.length === 2) {
                const n1 = newLayout[pair[0]] || { x: 100, y: 100 };
                const n2 = newLayout[pair[1]] || { x: 200, y: 200 };
                newPipes.push({
                   id: `pipe-${i}`,
                   points: [{ x: n1.x, y: n1.y }, { x: n2.x, y: n2.y }],
                   length: Math.hypot(n2.x - n1.x, n2.y - n1.y),
                   connectedTo: pair
                });
             }
          });
          
          putLayout(newLayout);
          putPipes(newPipes);
          setTranscript("Generated from document: " + file.name);
        }
      } else {
        const errText = await res.text();
        console.error("Layout generation failed", errText);
        alert("Document generation failed: " + errText);
      }
    } catch (err) {
      console.error("Document generation error", err);
      alert("Could not connect to backend for Document Generation.");
    } finally {
      setIsUploadingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorder.current = recorder;
      audioChunks.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunks.current.push(e.data);
      };

      recorder.onstop = async () => {
        setIsProcessingVoice(true);
        let mime = mediaRecorder.current?.mimeType || "audio/webm";
        if (mime.includes(";")) mime = mime.split(";")[0];
        
        const audioBlob = new Blob(audioChunks.current, { type: mime });
        const formData = new FormData();
        // Give it a generic extension based on mimeType, or just .webm
        const ext = mediaRecorder.current?.mimeType.includes("mp4") ? "mp4" : "webm";
        formData.append("audio", audioBlob, `voice.${ext}`);

        try {
          const res = await fetch("/api/v1/intake/stt", {
            method: "POST",
            body: formData,
          });
          if (res.ok) {
            const data = await res.json();
            setTranscript((prev) => prev + (prev ? " " : "") + data.transcript);
          } else {
            const errText = await res.text();
            console.error("Voice STT failed", errText);
            alert("Speech-to-text failed: " + errText);
          }
        } catch (err) {
          console.error("Voice STT error", err);
          alert("Could not connect to backend for STT.");
        } finally {
          setIsProcessingVoice(false);
          stream.getTracks().forEach(track => track.stop());
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Microphone access denied", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const buildLayoutFromTranscript = async () => {
    if (!transcript.trim()) return;
    setIsBuildingLayout(true);
    try {
      const res = await fetch("/api/v1/intake/layout-from-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.nodes && data.nodes.length > 0) {
          const newLayout: Record<string, any> = { _custom: { x: 0, y: 0 } };
          const VALID_SPRITES = ["beige", "blue", "cooler", "dryer", "tank"];
          data.nodes.forEach((n: any) => {
            newLayout[n.id] = {
              x: Math.min(Math.max(Number(n.x) || Math.floor(Math.random() * 400) + 100, 50), 600),
              y: Math.min(Math.max(Number(n.y) || Math.floor(Math.random() * 400) + 100, 50), 650),
              label: String(n.label || n.id),
              sprite: VALID_SPRITES.includes(n.sprite) ? n.sprite : "beige",
              typeLabel: n.typeLabel || "Custom unit"
            };
          });
          const newPipes: any[] = [];
          (data.pipes || []).forEach((pair: any, i: number) => {
             if (Array.isArray(pair) && pair.length === 2) {
                const n1 = newLayout[pair[0]] || { x: 100, y: 100 };
                const n2 = newLayout[pair[1]] || { x: 200, y: 200 };
                newPipes.push({
                   id: `pipe-${i}`,
                   points: [{ x: n1.x, y: n1.y }, { x: n2.x, y: n2.y }],
                   length: Math.hypot(n2.x - n1.x, n2.y - n1.y),
                   connectedTo: pair
                });
             }
          });
          
          putLayout(newLayout);
          putPipes(newPipes);
        }
      } else {
        const errText = await res.text();
        console.error("Layout generation failed", errText);
        alert("Layout generation failed: " + errText);
      }
    } catch (err) {
      console.error("Layout generation error", err);
      alert("Could not connect to backend for Layout Generation.");
    } finally {
      setIsBuildingLayout(false);
    }
  };
  useEffect(() => {
    const apply = () => {
      const raw = window.location.hash.replace(/^#/, "");
      const id = raw.split("/")[0];
      setDetailId(id || null);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  // The roster is the truth; local state only carries a drag in progress.
  useEffect(() => {
    setUnits(roster);
  }, [roster]);

  const openDetail = (id: string) => {
    setDetailId(id);
    window.history.replaceState(null, "", `#${id}`);
  };

  const closeDetail = () => {
    setDetailId(null);
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  };

  const detail = detailId ? units.find((u) => u.id === detailId) ?? null : null;

  const sorted = useMemo(() => {
    const copy = [...units];
    copy.sort((x, y) => {
      if (sort === "name") return x.name.localeCompare(y.name);
      if (sort === "status") return x.status.localeCompare(y.status);
      return y.kwh - x.kwh;
    });
    return copy;
  }, [units, sort]);

  return (
    <DashboardLayout
      title="Plant Flow"
      subtitle={`${a.facility.name} · ${fmtInt(a.closure.attributableKwh)} kWh on the graph`}
    >
      {detail ? (
        <UnitDetail unit={detail} onBack={closeDetail} onEdit={() => setForm(detail)} />
      ) : (
        <div className="fig-card mt-2 flex min-h-[calc(100vh-8rem)] flex-col gap-5 p-5 lg:flex-row">
          <section className="flex min-w-0 flex-[1.15] flex-col">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[18px] font-medium leading-[1.4] text-black">Plant Layout</h2>
              <div className="flex items-center gap-1 rounded-xl border border-neutral-300 bg-neutral-100 p-1">
                <ModeBtn active={mode === "select"} onClick={() => setMode("select")} icon={Cursor} label="Move" />
                <ModeBtn active={mode === "draw"} onClick={() => setMode("draw")} icon={GitCommit} label="Draw pipes" />
              </div>
            </div>
            {mode === "draw" && (
              <p className="mb-3 rounded-full bg-black px-4 py-2 text-center text-[12px] text-white">
                Click the canvas to draw. Enter finishes, Esc cancels.
              </p>
            )}
            <div>
              <PlantCanvas
                mode={mode}
                units={units}
                hideEntrance={!!layout["_custom"]}
                pipes={pipes}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onOpen={openDetail}
                onMove={(id, x, y) => setUnits((prev) => prev.map((u) => u.id === id ? { ...u, x, y } : u))}
                onMoveEnd={(id, x, y) => patchLayout(id, { x, y })}
                onPipesChange={putPipes}
              />
            </div>
            <div className="mt-3 flex justify-between">
              <button type="button" onClick={() => putPipes([])} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium text-danger hover:bg-danger-50">
                <Trash size={14} /> Clear pipes
              </button>
              <button type="button" onClick={() => { putPipes(INIT_PIPES); resetLayout(); }} className="rounded-lg px-3 py-1.5 text-[12px] font-medium text-ui-muted hover:bg-neutral-50">
                Reset layout
              </button>
            </div>
            
            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-dashed border-brand-300 bg-brand-50 p-4">
              <div className="flex items-center justify-between">
                <p className="text-[13px] text-brand-700 font-medium">AI Architect (Voice / Document)</p>
                <div className="flex gap-2">
                  <input
                    type="file"
                    accept="application/pdf,image/*"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingFile || isBuildingLayout}
                    className="flex h-9 px-4 items-center justify-center gap-2 rounded-full text-[13px] font-medium transition-colors bg-white border-[1.5px] border-brand-500 text-brand-600 hover:bg-brand-50 disabled:bg-neutral-200 disabled:text-neutral-500 disabled:border-transparent disabled:cursor-not-allowed"
                  >
                    {isUploadingFile ? "Uploading..." : <><UploadSimple size={16} /> Upload Map</>}
                  </button>
                  <button
                    type="button"
                    onClick={toggleRecording}
                    disabled={isProcessingVoice || isBuildingLayout || isUploadingFile}
                    className={`flex h-9 px-4 items-center justify-center gap-2 rounded-full text-[13px] font-medium transition-colors ${
                      isProcessingVoice
                        ? "bg-neutral-200 text-neutral-500 cursor-not-allowed"
                        : isRecording
                        ? "bg-danger text-white animate-pulse"
                        : "bg-white border-[1.5px] border-brand-500 text-brand-600 hover:bg-brand-50 disabled:bg-neutral-200 disabled:text-neutral-500 disabled:border-transparent"
                    }`}
                  >
                    {isProcessingVoice ? "Processing..." : isRecording ? <><Stop size={16} /> Stop</> : <><Microphone size={16} /> Start</>}
                  </button>
                </div>
              </div>
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="E.g. I have two compressors connected to a gas furnace..."
                className="w-full resize-none rounded-lg border border-neutral-300 p-3 text-[14px] shadow-inner focus:border-brand-500 focus:outline-none"
                rows={3}
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={buildLayoutFromTranscript}
                  disabled={!transcript.trim() || isBuildingLayout}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-600 px-4 text-[13px] font-medium text-white hover:bg-brand-700 disabled:bg-neutral-300 disabled:text-neutral-500"
                >
                  {isBuildingLayout ? "Building..." : "Generate Layout"}
                </button>
              </div>
            </div>
          </section>

          <section className="flex min-w-0 flex-1 flex-col">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button type="button" className="inline-flex h-12 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 text-[14px] font-medium text-black">
                      <ArrowUp size={18} />
                      Sort
                    </button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content align="start" sideOffset={6} className="z-50 rounded-xl border border-neutral-300 bg-white p-1 shadow-xl">
                      {([
                        ["demand", "Demand"],
                        ["name", "Name"],
                        ["status", "Status"],
                      ] as const).map(([id, lab]) => (
                        <DropdownMenu.Item key={id} className="cursor-pointer rounded-lg px-3 py-2 text-[14px] outline-none hover:bg-neutral-50" onSelect={() => setSort(id)}>
                          {lab}
                        </DropdownMenu.Item>
                      ))}
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
                <div className="flex h-12 items-center rounded-xl border border-neutral-300 p-1">
                  <button type="button" onClick={() => setView("list")} className={`grid size-10 place-items-center rounded-lg ${view === "list" ? "bg-white shadow-sm" : "text-neutral-600"}`} aria-label="List view">
                    <List size={20} />
                  </button>
                  <button type="button" onClick={() => setView("grid")} className={`grid size-10 place-items-center rounded-lg ${view === "grid" ? "bg-white shadow-sm" : "text-neutral-600"}`} aria-label="Grid view">
                    <SquaresFour size={20} />
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setForm("new")}
                className="inline-flex h-11 items-center gap-2 rounded-xl border-[1.5px] border-brand-400 bg-gradient-to-b from-brand-600 to-brand-400 px-4 text-[14px] font-medium text-white"
              >
                <Plus size={18} />
                Add Device
              </button>
            </div>

            <h3 className="mb-3 text-[18px] font-medium text-black">Machine Devices</h3>
            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              {view === "grid" ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {sorted.map((u) => (
                    <DeviceCard key={u.id} unit={u} selected={selectedId === u.id} onSelect={setSelectedId} onOpen={openDetail} onEdit={(id) => setForm(units.find((x) => x.id === id) ?? null)} />
                  ))}
                </div>
              ) : (
                <table className="w-full text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-neutral-300">
                      <th className="px-2 py-2.5 font-medium">Devices</th>
                      <th className="px-2 py-2.5 font-medium">Type</th>
                      <th className="px-2 py-2.5 font-medium">Device ID</th>
                      <th className="px-2 py-2.5 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((u) => (
                      <tr key={u.id} className={`h-12 border-b border-neutral-200 last:border-0 ${selectedId === u.id ? "bg-brand-50" : ""}`}>
                        <td className="px-2">
                          <button type="button" onClick={() => setSelectedId(u.id)} className="inline-flex items-center gap-2 font-medium text-black">
                            <UnitSprite kind={u.sprite} size="list" className="rounded" />
                            {u.name}
                          </button>
                        </td>
                        <td className="px-2 text-ui-muted">{u.type}</td>
                        <td className="px-2 text-ui-muted">{u.label}</td>
                        <td className="px-2">
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => setForm(u)}
                              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-ui-muted hover:bg-neutral-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => openDetail(u.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-brand-600"
                            >
                              <ArrowUpRight size={14} /> View
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </div>
      )}

      <DeviceFormModal
        open={form !== null}
        unit={form && form !== "new" ? form : null}
        onClose={() => setForm(null)}
        onSaved={(id) => { setSelectedId(id); setForm(null); }}
      />
    </DashboardLayout>
  );
}

function ModeBtn({
  active, onClick, icon: Ico, label,
}: { active: boolean; onClick: () => void; icon: typeof Cursor; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium ${
        active ? "bg-white text-brand-600 shadow-sm" : "text-ui-muted hover:text-black"
      }`}
    >
      <Ico size={14} />
      {label}
    </button>
  );
}
