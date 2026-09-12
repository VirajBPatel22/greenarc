import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import {
  SlidersHorizontal, List, LayoutGrid, Plus, X, Pencil, Save, Trash2, ArrowLeft,
  Search, Bell, Settings, MousePointer2, GitCommit, Undo, Scan
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
type Status = 'Running' | 'Warning' | 'Offline';

interface MachineData {
  id: string;
  label: string;
  name: string;
  type: string;
  location: string;
  pressure: number;
  temp: number;
  status: Status;
  maintenance: string;
  x: number;
  y: number;
  imageId: number;
}

interface Point { x: number; y: number; }
interface Pipe { id: string; points: Point[]; length?: number; connectedTo?: string[]; }

const STATUS_COLOR: Record<Status, string> = {
  Running: '#146E3C',
  Warning: '#F59E0B',
  Offline: '#EF4444',
};

// ─── Constants & Init ─────────────────────────────────────────────────────────
const GRID_SIZE = 20;

const MACHINE_IMAGES = [
  'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=150&h=150&fit=crop&q=80',
  'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=150&h=150&fit=crop&q=80',
  'https://images.unsplash.com/photo-1537151377170-9c19a791bbea?w=150&h=150&fit=crop&q=80',
];

const INIT_MACHINES: MachineData[] = [
  { id: 'comp-01', label: 'COMP-01', name: 'Atlas AirMax S110', type: 'Oil-Injected Screw, 110kW', location: 'Plant A - Bay 1', pressure: 6.5, temp: 46, status: 'Running', maintenance: '2025-07-15', x: 440, y: 500, imageId: 0 },
  { id: 'comp-02', label: 'COMP-02', name: 'Atlas AirMin S110', type: 'Oil-Injected Screw, 110kW', location: 'Plant A - Bay 2', pressure: 6.5, temp: 46, status: 'Running', maintenance: '2025-07-15', x: 440, y: 340, imageId: 1 },
  { id: 'comp-03', label: 'COMP-03', name: 'Atlas AirMax S110', type: 'Oil-Injected Screw, 110kW', location: 'Plant B - Bay 1', pressure: 6.5, temp: 46, status: 'Running', maintenance: '2025-07-15', x: 440, y: 160, imageId: 0 },
  { id: 'comp-04', label: 'COMP-04', name: 'Atlas AirMn S110',  type: 'Oil-Injected Screw, 110kW', location: 'Plant B - Bay 2', pressure: 6.5, temp: 46, status: 'Warning', maintenance: '2025-07-15', x: 180, y: 580, imageId: 1 },
  { id: 'comp-05', label: 'COMP-05', name: 'Atlas AirMax S110', type: 'Oil-Injected Screw, 110kW', location: 'Plant C - Bay 1', pressure: 6.5, temp: 46, status: 'Warning', maintenance: '2025-07-15', x: 180, y: 260, imageId: 1 },
];

const INIT_PIPES: Pipe[] = [
  { id: 'p1', points: [{x:560,y:660},{x:200,y:660},{x:200,y:100},{x:500,y:100},{x:500,y:660}] },
  { id: 'p2', points: [{x:280,y:100},{x:280,y:420},{x:500,y:420}] },
];

let _counter = 6;
const nextId = () => `COMP-${String(_counter++).padStart(2, '0')}`;
const nextPipeId = () => `pipe-${Date.now()}`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
// Returns 1 or 2 points to perfectly form an orthogonal L-shape from start to end
function getOrthogonalPath(start: Point, end: Point): Point[] {
  if (start.x === end.x && start.y === end.y) return [];
  if (start.x === end.x || start.y === end.y) return [end]; // straight line
  
  const dx = Math.abs(end.x - start.x);
  const dy = Math.abs(end.y - start.y);
  if (dx > dy) {
    return [{ x: end.x, y: start.y }, end];
  } else {
    return [{ x: start.x, y: end.y }, end];
  }
}

// Builds an SVG path with perfectly rounded smooth corners
function buildSmoothSVGPath(points: Point[], radius: number = 16): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;

  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];

    const d1 = { x: curr.x - prev.x, y: curr.y - prev.y };
    const d2 = { x: next.x - curr.x, y: next.y - curr.y };

    const len1 = Math.sqrt(d1.x * d1.x + d1.y * d1.y);
    const len2 = Math.sqrt(d2.x * d2.x + d2.y * d2.y);

    const r = Math.min(radius, len1 / 2, len2 / 2);

    if (r === 0) {
       d += ` L ${curr.x} ${curr.y}`;
       continue;
    }

    const n1 = { x: d1.x / len1, y: d1.y / len1 };
    const n2 = { x: d2.x / len2, y: d2.y / len2 };

    const p1 = { x: curr.x - n1.x * r, y: curr.y - n1.y * r };
    const p2 = { x: curr.x + n2.x * r, y: curr.y + n2.y * r };

    d += ` L ${p1.x} ${p1.y}`;
    d += ` Q ${curr.x} ${curr.y} ${p2.x} ${p2.y}`;
  }

  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;

  return d;
}

// Calculate total length of a pipe in pixels, convert to meters (e.g. 10px = 1m)
function calculatePipeLength(points: Point[]): number {
  let len = 0;
  for(let i=1; i<points.length; i++) {
    len += Math.abs(points[i].x - points[i-1].x) + Math.abs(points[i].y - points[i-1].y);
  }
  return len;
}

const ENTRANCE_ID = 'entrance';
const ENTRANCE_POINT = { x: 560, y: 660 };

function getSnapTarget(machines: MachineData[], p: Point) {
  const targets = [];
  
  targets.push({ id: ENTRANCE_ID, point: ENTRANCE_POINT });

  for (const m of machines) {
    // Top, Bottom, Left, Right endpoints of the machine's 80x80 bounding box
    targets.push({ id: m.id, point: { x: m.x, y: m.y - 40 } });
    targets.push({ id: m.id, point: { x: m.x, y: m.y + 40 } });
    targets.push({ id: m.id, point: { x: m.x - 40, y: m.y } });
    targets.push({ id: m.id, point: { x: m.x + 40, y: m.y } });
  }

  let best = null;
  let minDist = 40; // snap radius

  for (const t of targets) {
    const d = Math.abs(t.point.x - p.x) + Math.abs(t.point.y - p.y);
    if (d < minDist) {
      minDist = d;
      best = t;
    }
  }

  return best;
}

// ─── Interactive Canvas Component ─────────────────────────────────────────────
interface CanvasProps {
  mode: 'select' | 'draw';
  machines: MachineData[];
  pipes: Pipe[];
  onMachineMove: (id: string, x: number, y: number) => void;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onPipesChange: (pipes: Pipe[]) => void;
}

function PlantCanvas({ mode, machines, pipes, onMachineMove, selectedId, onSelect, onPipesChange }: CanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Dragging Machines state
  const [dragging, setDragging] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  // Drawing Pipes state
  const [currentPath, setCurrentPath] = useState<Point[]>([]);
  const [mousePos, setMousePos] = useState<Point | null>(null);
  const [drawingSource, setDrawingSource] = useState<string | null>(null);

  const getPos = (e: React.PointerEvent | React.MouseEvent) => {
    const rect = containerRef.current!.getBoundingClientRect();
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;
    return {
      x: Math.round(rawX / GRID_SIZE) * GRID_SIZE,
      y: Math.round(rawY / GRID_SIZE) * GRID_SIZE
    };
  };

  const handlePointerDown = (e: React.PointerEvent, id?: string) => {
    if (mode === 'select') {
      if (id) {
        e.stopPropagation();
        onSelect(id);
        const target = e.currentTarget as HTMLElement;
        const rect = target.getBoundingClientRect();
        setOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        setDragging(id);
        target.setPointerCapture(e.pointerId);
      } else {
        onSelect(null);
      }
    } else if (mode === 'draw') {
      if ((e.target as HTMLElement).closest('.draw-ui')) return;
      
      const p = getPos(e);
      const snap = getSnapTarget(machines, p);

      if (currentPath.length === 0) {
        if (snap) {
          setCurrentPath([snap.point]);
          setDrawingSource(snap.id);
        } else {
          setCurrentPath([p]);
          setDrawingSource(null);
        }
      } else {
        const last = currentPath[currentPath.length - 1];
        const finalP = snap ? snap.point : p;
        
        const pathAddition = getOrthogonalPath(last, finalP);
        
        if (pathAddition.length > 0) {
          const newPath = [...currentPath, ...pathAddition];
          setCurrentPath(newPath);
          
          if (snap) {
             // Auto-finish if snapped to a machine port
             onPipesChange([...pipes, { 
               id: nextPipeId(), 
               points: newPath, 
               length: calculatePipeLength(newPath),
               connectedTo: drawingSource ? [drawingSource, snap.id] : [snap.id]
             }]);
             setCurrentPath([]);
             setDrawingSource(null);
             setMousePos(null);
          }
        }
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (mode === 'select' && dragging && containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      let newX = e.clientX - containerRect.left - offset.x;
      let newY = e.clientY - containerRect.top - offset.y;
      newX = Math.round(newX / GRID_SIZE) * GRID_SIZE;
      newY = Math.round(newY / GRID_SIZE) * GRID_SIZE;
      onMachineMove(dragging, newX, newY);
    } else if (mode === 'draw' && currentPath.length > 0) {
      const p = getPos(e);
      const snap = getSnapTarget(machines, p);
      setMousePos(snap ? snap.point : p);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (mode === 'select' && dragging) {
      const target = e.currentTarget as HTMLElement;
      target.releasePointerCapture(e.pointerId);
      setDragging(null);
    }
  };

  const finishDrawing = (e?: React.MouseEvent | KeyboardEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    if (currentPath.length > 1) {
      onPipesChange([...pipes, { 
        id: nextPipeId(), 
        points: currentPath, 
        length: calculatePipeLength(currentPath),
        connectedTo: drawingSource ? [drawingSource] : []
      }]);
    }
    setCurrentPath([]);
    setDrawingSource(null);
    setMousePos(null);
  };
  
  const cancelDrawing = (e?: React.MouseEvent | KeyboardEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    setCurrentPath([]);
    setDrawingSource(null);
    setMousePos(null);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancelDrawing(e);
      if (e.key === 'Enter') finishDrawing(e);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentPath]);

  // Generate Adjacency Graph (Backend data representation)
  const graphData = useMemo(() => {
    const nodes = [
      { id: ENTRANCE_ID, type: 'entrance' },
      ...machines.map(m => ({ id: m.id, type: 'compressor' }))
    ];
    
    // N x N adjacency matrix filled with 0s
    const matrix = Array(nodes.length).fill(null).map(() => Array(nodes.length).fill(0));
    const nodeIds = nodes.map(n => n.id);
    
    const edges = pipes.filter(p => p.connectedTo && p.connectedTo.length === 2).map(p => {
      const srcIdx = nodeIds.indexOf(p.connectedTo![0]);
      const tgtIdx = nodeIds.indexOf(p.connectedTo![1]);
      if (srcIdx !== -1 && tgtIdx !== -1) {
        matrix[srcIdx][tgtIdx] = p.length || 0;
        matrix[tgtIdx][srcIdx] = p.length || 0; // Bidirectional mapping
      }
      return { source: p.connectedTo![0], target: p.connectedTo![1], length: p.length };
    });

    return { nodes, edges, matrix, matrixIndex: nodeIds };
  }, [machines, pipes]);

  // Log graph matrix to console for backend testing
  useEffect(() => {
    console.groupCollapsed('🏭 Plant Flow Graph Updated');
    console.log('Nodes:', graphData.nodes);
    console.log('Edges (Pipes):', graphData.edges);
    console.table(graphData.matrix);
    console.log('Matrix Index Mapping:', graphData.matrixIndex);
    console.groupEnd();
  }, [graphData]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full bg-[#F8FAFC] overflow-hidden shadow-sm border border-[#E4E7EE] touch-none"
      style={{
        backgroundImage: 'radial-gradient(#CBD5E1 1.5px, transparent 1.5px)',
        backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
        cursor: mode === 'draw' ? 'crosshair' : 'default'
      }}
      onPointerDown={(e) => handlePointerDown(e)}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onContextMenu={(e) => { e.preventDefault(); cancelDrawing(e); }}
    >
      {/* Hidden Graph Data for Backend parsing */}
      <pre id="plant-graph-data" className="hidden">{JSON.stringify(graphData)}</pre>
      
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#2D71F7" floodOpacity="0.15" />
          </filter>
        </defs>

        {/* Saved Pipes */}
        {pipes.map(pipe => {
          const d = buildSmoothSVGPath(pipe.points);
          // Midpoint for badge
          const midIdx = Math.floor(pipe.points.length / 2);
          const midP = pipe.points[midIdx];

          return (
            <g key={pipe.id}>
              {/* Pipe Body */}
              <path d={d} fill="none" stroke="#427DF8" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" filter="url(#shadow)" />
              {/* Flow Animation (chevrons) */}
              <path d={d} fill="none" stroke="#ffffff" strokeWidth="3" strokeDasharray="8 24" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'flowDash 2s linear infinite' }} />
              
              {/* Distance Badge */}
              {pipe.length && pipe.length > 0 && pipe.points.length > 1 && (
                <g transform={`translate(${midP.x}, ${midP.y - 20})`}>
                  <rect x="-25" y="-12" width="50" height="24" rx="12" fill="#132649" opacity="0.95" />
                  <text x="0" y="4" fill="white" fontSize="11" fontWeight="bold" textAnchor="middle">
                    {(pipe.length / 10).toFixed(1)}m
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Current Drawing Pipe */}
        {currentPath.length > 0 && mousePos && (
          <g>
            <path 
              d={buildSmoothSVGPath([...currentPath, ...getOrthogonalPath(currentPath[currentPath.length-1], mousePos)])} 
              fill="none" stroke="#427DF8" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" opacity="0.5"
            />
            {/* Dots at vertices */}
            {currentPath.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="4" fill="white" stroke="#2D71F7" strokeWidth="2" />)}
            {/* End dot */}
            {(() => {
                const addPoints = getOrthogonalPath(currentPath[currentPath.length-1], mousePos);
                const ep = addPoints.length > 0 ? addPoints[addPoints.length-1] : mousePos;
                return <circle cx={ep.x} cy={ep.y} r="5" fill="#4ade80" stroke="#fff" strokeWidth="2" />;
            })()}
          </g>
        )}

        <style>{`@keyframes flowDash { to { stroke-dashoffset: -32; } }`}</style>
      </svg>

      {/* Floating Finish Button when drawing */}
      {currentPath.length > 0 && mousePos && (
         <div 
           className="draw-ui absolute z-50 flex items-center gap-1.5 bg-white p-1.5 rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.15)] border border-[#E4E7EE] pointer-events-auto transition-all"
           style={{ 
             left: currentPath[currentPath.length-1].x + 15,
             top: currentPath[currentPath.length-1].y - 35
           }}
         >
           <button onClick={finishDrawing} className="w-8 h-8 flex items-center justify-center bg-[#146E3C] hover:bg-green-700 text-white rounded-full shadow-sm transition-transform hover:scale-105 active:scale-95" title="Finish Pipe (Enter)">
             <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
           </button>
           <button onClick={cancelDrawing} className="w-8 h-8 flex items-center justify-center bg-[#EF4444] hover:bg-red-600 text-white rounded-full shadow-sm transition-transform hover:scale-105 active:scale-95" title="Cancel (Esc)">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
           </button>
         </div>
      )}

      {/* Entrance Point target visual */}
      <div className="absolute" style={{ left: ENTRANCE_POINT.x, top: ENTRANCE_POINT.y, transform: 'translate(-5px, -5px)' }}>
          <div className="w-[10px] h-[10px] rounded-full bg-[#2D71F7] ring-4 ring-blue-100 opacity-50 pointer-events-none" />
      </div>

      <div className="absolute bottom-[30px] right-[40px] bg-[#CFE0FC] px-2 py-4 rounded-md shadow-sm border border-[#A4C4FA]">
         <span className="text-[12px] font-bold text-[#2D71F7]" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>Entrance</span>
      </div>

      {/* Machines */}
      {machines.map(m => (
        <div
          key={m.id}
          className="absolute flex items-center gap-3 select-none"
          style={{ 
            left: m.x, 
            top: m.y,
            zIndex: selectedId === m.id || dragging === m.id ? 10 : 1,
            transform: 'translate(-40px, -40px)',
            pointerEvents: mode === 'draw' ? 'none' : 'auto'
          }}
          onPointerDown={(e) => handlePointerDown(e, m.id)}
        >
          <div className={`w-[80px] h-[80px] rounded-lg overflow-hidden shadow-lg border-2 transition-colors ${mode === 'select' ? 'cursor-grab active:cursor-grabbing' : ''} bg-white ${selectedId === m.id ? 'border-[#2D71F7]' : 'border-transparent'}`}>
            <img src={MACHINE_IMAGES[m.imageId % MACHINE_IMAGES.length]} alt={m.name} className="w-full h-full object-cover opacity-90 mix-blend-multiply" draggable={false} />
          </div>

          <div className="bg-white rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.08)] p-2.5 w-[110px] border border-[#E4E7EE] pointer-events-none">
            <p className="text-[12px] font-bold text-[#132649] mb-1.5">{m.label}</p>
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-[#666D80]">Temp</span><span className="font-semibold text-[#2D71F7]">{m.temp}°C</span>
            </div>
            <div className="flex justify-between items-center text-[10px] mt-0.5">
              <span className="text-[#666D80]">Pressure</span><span className="font-semibold text-[#2D71F7]">{m.pressure} bar</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
// ─── Machine Detail Panel & Modal ───────────────────────────────────────────
// (Unchanged from previous implementation, as requested "editing... which you already did should be included")
// 
interface DetailPanelProps {
  machine: MachineData;
  onClose: () => void;
  onSave:  (m: MachineData) => void;
  onDelete:(id: string) => void;
}

function MachineDetailPanel({ machine, onClose, onSave, onDelete }: DetailPanelProps) {
  const [editing, setEditing] = useState(false);
  const [form, setForm]       = useState<MachineData>(machine);
  useEffect(() => { setForm(machine); setEditing(false); }, [machine]);
  const handleSave = () => { onSave(form); setEditing(false); };
  
  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-[#E4E7EE] shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#F4F7F9]">
        <button onClick={onClose} className="flex items-center gap-1.5 text-[12px] font-medium text-[#666D80] hover:text-[#132649]">
          <ArrowLeft className="w-4 h-4"/> Back
        </button>
        <div className="flex items-center gap-2">
          {!editing ? (
            <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 text-[12px] font-semibold text-[#2D71F7] bg-blue-50 px-3 py-1.5 rounded-lg">
              <Pencil className="w-3.5 h-3.5"/> Edit
            </button>
          ) : (
            <>
              <button onClick={() => setEditing(false)} className="text-[12px] font-semibold text-[#666D80] border px-3 py-1.5 rounded-lg">Cancel</button>
              <button onClick={handleSave} className="flex items-center gap-1.5 text-[12px] font-semibold text-white bg-[#2D71F7] px-3 py-1.5 rounded-lg shadow-sm">
                <Save className="w-3.5 h-3.5"/> Save
              </button>
            </>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="w-full h-40 bg-[#F4F7F9] rounded-xl overflow-hidden border border-[#E4E7EE] flex items-center justify-center">
            <img src={MACHINE_IMAGES[machine.imageId % MACHINE_IMAGES.length]} className="h-full object-cover mix-blend-multiply opacity-80" alt=""/>
        </div>
        {editing ? (
          <div className="space-y-3">
             <div><label className="text-[11px] font-semibold text-[#666D80]">Name</label><input className="w-full border rounded-lg h-9 px-3 text-[12px]" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} /></div>
             <div className="grid grid-cols-2 gap-2">
               <div><label className="text-[11px] font-semibold text-[#666D80]">Temp (°C)</label><input type="number" className="w-full border rounded-lg h-9 px-3 text-[12px]" value={form.temp} onChange={e=>setForm({...form, temp: Number(e.target.value)})} /></div>
               <div><label className="text-[11px] font-semibold text-[#666D80]">Pressure</label><input type="number" className="w-full border rounded-lg h-9 px-3 text-[12px]" value={form.pressure} onChange={e=>setForm({...form, pressure: Number(e.target.value)})} /></div>
             </div>
             <div>
                <label className="text-[11px] font-semibold text-[#666D80] block mb-1">Status</label>
                <div className="flex gap-1.5">
                  {(['Running', 'Warning', 'Offline'] as Status[]).map(s => (
                    <button key={s} onClick={() => setForm({...form, status: s})} className="flex-1 h-8 rounded-lg text-[11px] font-semibold border" style={{ background: form.status === s ? STATUS_COLOR[s] : '#fff', color: form.status === s ? '#fff' : '#666D80', borderColor: form.status === s ? STATUS_COLOR[s] : '#E4E7EE' }}>{s}</button>
                  ))}
                </div>
              </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div><p className="text-[16px] font-bold text-[#132649]">{machine.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[12px] font-semibold text-[#2D71F7] bg-blue-50 px-2 py-0.5 rounded-md">{machine.label}</span>
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold" style={{ backgroundColor: STATUS_COLOR[machine.status]+'20', color: STATUS_COLOR[machine.status] }}><span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: STATUS_COLOR[machine.status] }}/> {machine.status}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#F4F7F9]">
              <div><p className="text-[11px] text-[#666D80]">Pressure</p><p className="text-[14px] font-semibold text-[#132649]">{machine.pressure} bar</p></div>
              <div><p className="text-[11px] text-[#666D80]">Temperature</p><p className="text-[14px] font-semibold text-[#132649]">{machine.temp}°C</p></div>
            </div>
          </div>
        )}
      </div>
      {!editing && (
        <div className="p-4 border-t border-[#F4F7F9]">
          <button onClick={() => onDelete(machine.id)} className="w-full flex items-center justify-center gap-2 h-9 rounded-xl border border-red-200 text-[12px] font-semibold text-red-500 hover:bg-red-50"><Trash2 className="w-3.5 h-3.5"/> Delete Device</button>
        </div>
      )}
    </div>
  );
}

function AddDeviceModal({ onClose, onAdd }: { onClose: () => void, onAdd: (m: MachineData) => void }) {
  const [code, setCode] = useState('SA1000342');
  const handleAdd = () => {
    const id = nextId();
    onAdd({
      id, label: id, name: 'Atlas AirMax S110', type: 'Oil-Injected Screw, 110kW',
      location: 'Plant A - Bay 1', pressure: 7.2, temp: 46, status: 'Running',
      maintenance: '2025-07-15', x: 200, y: 300, imageId: Math.floor(Math.random() * 3)
    });
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(19,38,73,0.3)', backdropFilter: 'blur(2px)' }}>
      <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-[440px] overflow-hidden relative">
        <div className="px-7 pt-7 pb-5">
           <h2 className="text-[20px] font-bold text-[#132649] mb-1">Add New Device</h2>
           <p className="text-[13px] text-[#666D80] leading-relaxed pr-4 mb-6">Add new device to monitor performance, reduce downtime, and optimize energy use. It only takes minute to get started</p>
           <label className="text-[13px] font-semibold text-[#132649] block mb-2">Input Device Code</label>
           <input value={code} onChange={e => setCode(e.target.value)} className="w-full h-[46px] px-4 rounded-xl border border-[#E4E7EE] text-[14px] text-[#132649] outline-none focus:border-[#2D71F7] focus:ring-1 focus:ring-[#2D71F7] transition-all mb-4" />
           <button onClick={handleAdd} className="w-full h-[46px] rounded-xl bg-[#427DF8] hover:bg-blue-600 text-white text-[14px] font-semibold transition-colors shadow-sm mb-4">Add New Device</button>
           <div className="flex items-center gap-3 mb-4">
             <div className="flex-1 h-px bg-[#E4E7EE]"/>
             <span className="text-[13px] text-[#666D80] font-medium">Or</span>
             <div className="flex-1 h-px bg-[#E4E7EE]"/>
           </div>
           <button className="w-full h-[46px] rounded-xl bg-white border border-[#E4E7EE] hover:bg-gray-50 text-[#132649] text-[14px] font-semibold transition-colors flex items-center justify-center gap-2">
             <Scan className="w-4 h-4"/> Add New Device
           </button>
        </div>
        <button onClick={onClose} className="absolute top-6 right-6 text-[#666D80] hover:text-[#132649]"><X className="w-5 h-5" /></button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function PlantFlow() {
  const [machines, setMachines] = useState<MachineData[]>(INIT_MACHINES);
  const [pipes, setPipes] = useState<Pipe[]>(INIT_PIPES);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [mode, setMode] = useState<'select' | 'draw'>('select');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const selectedMachine = selectedId ? machines.find(m => m.id === selectedId) ?? null : null;
  const handleAddDevice = (m: MachineData) => {
    setMachines(prev => [...prev, m]);
    setShowAdd(false);
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col h-full mt-6 max-w-[1400px] mx-auto">
        <div className="flex justify-between items-center mb-6">
           <div>
             <h1 className="text-[24px] font-bold text-[#132649]">Compressors</h1>
             <p className="text-[13px] text-[#666D80] mt-1">Updated: 12s ago, 19:00</p>
           </div>
        </div>

        <div className="flex gap-6 h-[750px]">
          
          {/* ── LEFT: Custom Canvas ── */}
          <div className="flex-[1.2] bg-white rounded-3xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#E4E7EE] flex flex-col relative">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-[18px] font-bold text-[#132649]">Compressor Plant Layout</h2>
              
              {/* Toolbar for Drawing Paths */}
              <div className="flex items-center gap-1 bg-[#F8FAFC] border border-[#E4E7EE] p-1 rounded-xl">
                <button 
                  onClick={() => setMode('select')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all ${mode === 'select' ? 'bg-white shadow-sm text-[#2D71F7]' : 'text-[#666D80] hover:text-[#132649]'}`}
                >
                  <MousePointer2 className="w-3.5 h-3.5"/> Move Devices
                </button>
                <button 
                  onClick={() => setMode('draw')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all ${mode === 'draw' ? 'bg-white shadow-sm text-[#2D71F7]' : 'text-[#666D80] hover:text-[#132649]'}`}
                >
                  <GitCommit className="w-3.5 h-3.5"/> Draw Pipes
                </button>
              </div>
            </div>

            {mode === 'draw' && (
               <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-[#132649] text-white text-[12px] font-medium px-4 py-2 rounded-full shadow-lg opacity-90 animate-pulse">
                 Click on grid to draw. Right-click or Esc to finish pipe.
               </div>
            )}

            <div className="flex-1 rounded-2xl relative">
              <PlantCanvas 
                mode={mode}
                machines={machines} 
                pipes={pipes}
                onMachineMove={(id, x, y) => setMachines(prev => prev.map(m => m.id === id ? { ...m, x, y } : m))} 
                selectedId={selectedId}
                onSelect={setSelectedId}
                onPipesChange={setPipes}
              />
            </div>
            
            <div className="mt-4 flex justify-between items-center">
               <button onClick={() => setPipes([])} className="text-[12px] font-semibold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5"/> Clear All Pipes
               </button>
               <button onClick={() => setPipes(INIT_PIPES)} className="text-[12px] font-semibold text-[#666D80] hover:bg-gray-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                  <Undo className="w-3.5 h-3.5"/> Reset to Default
               </button>
            </div>
          </div>

          {/* ── RIGHT: Device Panel or Detail ── */}
          <div className="flex-1 bg-white rounded-3xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#E4E7EE] flex flex-col min-w-0">
            {selectedMachine ? (
              <MachineDetailPanel machine={selectedMachine} onClose={() => setSelectedId(null)} onSave={m => setMachines(p => p.map(o => o.id === m.id ? m : o))} onDelete={id => {setMachines(p => p.filter(m => m.id !== id)); setSelectedId(null)}} />
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex gap-3">
                    <button className="flex items-center gap-2 h-10 px-4 bg-white border border-[#E4E7EE] rounded-xl text-[13px] font-medium text-[#132649] shadow-sm hover:bg-gray-50"><SlidersHorizontal className="w-4 h-4"/> Sort</button>
                    <div className="flex items-center p-1 bg-[#F8FAFC] border border-[#E4E7EE] rounded-xl">
                       <button onClick={() => setView('list')} className={`w-9 h-8 rounded-lg flex items-center justify-center transition-all ${view === 'list' ? 'bg-white shadow-sm' : 'text-[#666D80]'}`}><List className="w-4 h-4"/></button>
                       <button onClick={() => setView('grid')} className={`w-9 h-8 rounded-lg flex items-center justify-center transition-all ${view === 'grid' ? 'bg-white shadow-sm' : 'text-[#666D80]'}`}><LayoutGrid className="w-4 h-4"/></button>
                    </div>
                  </div>
                  <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 h-10 px-5 bg-[#427DF8] hover:bg-blue-600 text-white rounded-xl text-[13px] font-semibold shadow-sm"><Plus className="w-4 h-4"/> Add Device</button>
                </div>
                <h3 className="text-[16px] font-bold text-[#132649] mb-4">Machine Devices</h3>
                <div className="flex-1 overflow-y-auto pr-2 -mr-2">
                  {view === 'grid' ? (
                    <div className="grid grid-cols-2 gap-4">
                      {machines.map(m => (
                        <div key={m.id} onClick={() => setSelectedId(m.id)} className="bg-white rounded-[20px] border border-[#E4E7EE] overflow-hidden cursor-pointer hover:shadow-md transition-all group">
                          <div className="flex items-center justify-between px-4 py-3 bg-[#5A8DF8] text-white">
                            <span className="text-[13px] font-semibold">{m.label}</span>
                            <span className="flex items-center gap-1.5 bg-white text-[#132649] text-[11px] font-semibold px-2 py-1 rounded-full shadow-sm"><span className="w-1.5 h-1.5 rounded-full" style={{ background: STATUS_COLOR[m.status] }}/>{m.status}</span>
                          </div>
                          <div className="h-[140px] flex items-center justify-center bg-[#F8FAFC]"><img src={MACHINE_IMAGES[m.imageId % MACHINE_IMAGES.length]} className="w-24 h-24 object-cover mix-blend-multiply opacity-90 group-hover:scale-110 transition-transform" alt=""/></div>
                          <div className="px-4 py-4">
                            <div className="space-y-2 text-[11px]">
                              <div className="flex justify-between"><span className="text-[#666D80]">Name</span><span className="font-semibold text-[#132649]">{m.name}</span></div>
                              <div className="flex justify-between"><span className="text-[#666D80]">Type</span><span className="text-[#132649]">{m.type}</span></div>
                              <div className="flex justify-between"><span className="text-[#666D80]">Location</span><span className="text-[#132649]">{m.location}</span></div>
                              <div className="flex justify-between"><span className="text-[#666D80]">Pressure (bar)</span><span className="text-[#132649]">{m.pressure}</span></div>
                            </div>
                            <button className="w-full mt-4 h-9 flex items-center justify-center gap-2 bg-[#427DF8] text-white text-[12px] font-semibold rounded-xl opacity-90 group-hover:opacity-100 transition-opacity">
                              <span className="text-[14px]">↗</span> View Detail
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-[#E4E7EE] overflow-hidden">
                      <div className="grid grid-cols-[3fr_2fr_2fr_1fr] gap-4 px-5 py-3 border-b border-[#E4E7EE] bg-[#F8FAFC]">
                        <span className="text-[13px] font-semibold text-[#132649]">Devices</span>
                        <span className="text-[13px] font-semibold text-[#132649]">Type</span>
                        <span className="text-[13px] font-semibold text-[#132649]">Device ID</span>
                        <span className="text-[13px] font-semibold text-[#132649]">Action</span>
                      </div>
                      <div className="divide-y divide-[#E4E7EE]">
                        {machines.map(m => (
                          <div key={m.id} onClick={() => setSelectedId(m.id)} className="grid grid-cols-[3fr_2fr_2fr_1fr] gap-4 px-5 py-3 items-center hover:bg-[#F8FAFC] cursor-pointer">
                            <div className="flex items-center gap-3"><img src={MACHINE_IMAGES[m.imageId % MACHINE_IMAGES.length]} className="w-8 h-8 rounded object-cover" alt="" /><span className="text-[13px] font-semibold text-[#132649]">{m.name}</span></div>
                            <span className="text-[13px] text-[#666D80]">{m.type}</span>
                            <span className="text-[13px] text-[#666D80]">{m.label}</span>
                            <button className="flex items-center gap-1 text-[13px] font-medium text-[#427DF8] hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 w-fit">↗ View</button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {showAdd && <AddDeviceModal onClose={() => setShowAdd(false)} onAdd={handleAddDevice}/>}
    </DashboardLayout>
  );
}
