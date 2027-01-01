import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./patch-bay.css";

export type PatchSource = { id: string; label: string; color: string };
export type PatchDestination = { id: string; label: string };
export type PatchConnection = { source: string; destination: string };

type Props = {
  sources?: PatchSource[];
  destinations?: PatchDestination[];
  initialConnections?: PatchConnection[];
  onChange?: (connections: PatchConnection[]) => void;
  /** Time for the plug to settle into its socket, in milliseconds. */
  settle?: number;
};

const defaultSources: PatchSource[] = [
  { id: "files", label: "Files", color: "#ffc746" },
  { id: "forms", label: "Forms", color: "#59e2af" },
  { id: "events", label: "Events", color: "#83beff" },
];
const defaultDestinations: PatchDestination[] = [
  { id: "storage", label: "Storage" },
  { id: "sheets", label: "Sheets" },
  { id: "inbox", label: "Inbox" },
];
type Point = { x: number; y: number };
type Drag = { source: string; pointer: number; start: Point; at: Point; moved: boolean };
const width = 320;
const point = (side: "source" | "destination", index: number): Point => ({ x: side === "source" ? 96 : 224, y: 28 + index * 50 });

// Each tangent leaves its socket horizontally, with slack hanging down between them.
function cablePath(a: Point, b: Point) {
  const bend = Math.min(68, Math.max(22, Math.abs(b.x - a.x) * 0.46));
  const slack = Math.min(34, 12 + Math.abs(b.y - a.y) * 0.10);
  const endBend = b.x >= a.x ? bend : -bend;
  return `M ${a.x} ${a.y} C ${a.x + bend} ${a.y + slack}, ${b.x - endBend} ${b.y + slack}, ${b.x} ${b.y}`;
}

function Cable({ a, b, color, loose = false }: { a: Point; b: Point; color: string; loose?: boolean }) {
  const d = cablePath(a, b);
  return <g className="patch-cable" data-loose={loose || undefined} style={{ "--patch-wire": color } as CSSProperties}>
    <path className="patch-cable-shadow" d={d} />
    <path className="patch-cable-edge" d={d} />
    <path className="patch-cable-body" d={d} />
    <path className="patch-cable-glint" d={d} />
    {loose && <g transform={`translate(${b.x} ${b.y})`}><circle r="8.5" fill="#10121b" opacity=".42" /><circle r="6.5" fill="#1b1d2a" /><circle r="4.3" fill={color} /><circle r="1.8" fill="#faf7e8" opacity=".8" /></g>}
  </g>;
}

/** A tactile one-to-one mapping control. It changes local routing state only. */
export function PatchBay({ sources = defaultSources, destinations = defaultDestinations, initialConnections = [], onChange, settle = 360 }: Props) {
  const board = useRef<HTMLDivElement>(null);
  const activeDrag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const [connections, setConnections] = useState<PatchConnection[]>(() => {
    // Preserve only distinct, existing ports.
    const result: PatchConnection[] = [];
    for (const c of initialConnections) if (
      sources.some((s) => s.id === c.source) && destinations.some((d) => d.id === c.destination)
      && !result.some((r) => r.source === c.source || r.destination === c.destination)
    ) result.push(c);
    return result;
  });
  const [selected, setSelected] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [message, setMessage] = useState("Drag a cable or tap two ports.");
  const height = Math.max(1, sources.length, destinations.length) * 50 + 6;
  const visibleConnections = connections.filter((c) => sources.some((s) => s.id === c.source) && destinations.some((d) => d.id === c.destination));
  const sourceIndex = (id: string) => sources.findIndex((s) => s.id === id);
  const destIndex = (id: string) => destinations.findIndex((d) => d.id === id);
  const sourceLabel = (id: string) => sources.find((s) => s.id === id)?.label ?? id;
  const destinationLabel = (id: string) => destinations.find((d) => d.id === id)?.label ?? id;
  const sourceColor = (id: string) => sources.find((s) => s.id === id)?.color ?? "#a9d4ff";

  const commit = (next: PatchConnection[]) => {
    setConnections(next);
    onChange?.(next.map((c) => ({ ...c })));
  };
  const choose = (id: string) => {
    setSelected((now) => now === id ? null : id);
    setMessage(selected === id ? "Drag a cable or tap two ports." : `${sourceLabel(id)} selected. Choose a destination.`);
  };
  const connect = (source: string, destination: string) => {
    if (sourceIndex(source) < 0 || destIndex(destination) < 0) return;
    const exists = visibleConnections.some((c) => c.source === source && c.destination === destination);
    if (!exists) commit([...visibleConnections.filter((c) => c.source !== source && c.destination !== destination), { source, destination }]);
    setSelected(null);
    setMessage(`${sourceLabel(source)} → ${destinationLabel(destination)} connected.`);
  };
  const unplug = (id: string) => {
    const existing = visibleConnections.find((c) => c.destination === id);
    if (!existing) return;
    commit(visibleConnections.filter((c) => c.destination !== id));
    setMessage(`${sourceLabel(existing.source)} unplugged from ${destinationLabel(id)}.`);
  };
  const useDestination = (id: string) => selected ? connect(selected, id) : unplug(id);
  const relative = (event: PointerEvent): Point => {
    const box = board.current!.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(width, (event.clientX - box.x) / Math.max(1, box.width) * width)),
      y: Math.max(0, Math.min(height, (event.clientY - box.y) / Math.max(1, box.height) * height)),
    };
  };
  const targetAt = (at: Point) => {
    if (at.x < 198) return undefined;
    return destinations.find((_, i) => Math.abs(point("destination", i).y - at.y) <= 23)?.id;
  };
  const begin = (event: PointerEvent<HTMLButtonElement>, id: string) => {
    if (event.button !== 0 || activeDrag.current) return;
    suppressClick.current = false;
    const start = relative(event);
    activeDrag.current = { source: id, pointer: event.pointerId, start, at: start, moved: false };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* Synthetic pointers need no capture. */ }
  };
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const current = activeDrag.current;
    if (!current || current.pointer !== event.pointerId) return;
    const at = relative(event);
    const moved = current.moved || Math.hypot(at.x - current.start.x, at.y - current.start.y) > 8;
    if (!moved) return;
    event.preventDefault();
    const next = { ...current, at, moved };
    activeDrag.current = next;
    setDrag(next);
    setSelected(current.source);
  };
  const end = (event: PointerEvent<HTMLButtonElement>) => {
    const current = activeDrag.current;
    if (!current || current.pointer !== event.pointerId) return;
    activeDrag.current = null;
    setDrag(null);
    if (!current.moved) return; // The native click is the equivalent tap/keyboard action.
    suppressClick.current = true;
    const target = targetAt(relative(event));
    if (target) connect(current.source, target);
    else {
      setSelected(current.source);
      setMessage(`${sourceLabel(current.source)} selected. Choose a destination.`);
    }
  };
  const cancel = (event?: PointerEvent<HTMLButtonElement>) => {
    if (!activeDrag.current || (event && activeDrag.current.pointer !== event.pointerId)) return;
    const moved = activeDrag.current.moved;
    activeDrag.current = null;
    setDrag(null);
    if (moved) {
      suppressClick.current = true;
      setSelected(null);
      setMessage("Cable released. Drag a cable or tap two ports.");
    }
  };
  const key = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    cancel();
    setSelected(null);
    setMessage("Drag a cable or tap two ports.");
  };
  const colorStyle = (color: string) => ({ "--patch-port": color } as CSSProperties);
  const portStyle = (side: "source" | "destination", index: number, color: string) => ({
    ...colorStyle(color),
    "--patch-y": `${point(side, index).y / height * 100}%`,
  } as CSSProperties);
  const hovering = drag && targetAt(drag.at);
  const looseStart = drag ? point("source", sourceIndex(drag.source)) : null;
  const looseEnd = drag && hovering ? point("destination", destIndex(hovering)) : drag?.at;
  return (
    <div className="patch-bay" style={{ "--patch-settle": `${Math.max(0, settle)}ms` } as CSSProperties} onKeyDown={key}>
      <div className="patch-head">
        <div><span className="patch-kicker">SIGNAL ROUTING</span><strong>Patch bay</strong></div>
        <div className="patch-meter"><span className="patch-led" data-live={visibleConnections.length > 0 || undefined} /><span>{visibleConnections.length}/{Math.min(sources.length, destinations.length)} linked</span></div>
      </div>
      <div className="patch-labels" aria-hidden="true"><span>OUTPUT</span><span>INPUT</span></div>
      <div ref={board} className="patch-board" style={{ aspectRatio: `${width} / ${height}` }} data-dragging={!!drag || undefined}>
        <div className="patch-board-grid" aria-hidden="true" />
        <svg className="patch-wires" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          {visibleConnections.filter((c) => drag?.source !== c.source).map((c) => <Cable key={`${c.source}-${c.destination}`} a={point("source", sourceIndex(c.source))} b={point("destination", destIndex(c.destination))} color={sourceColor(c.source)} />)}
          {looseStart && looseEnd && drag && <Cable a={looseStart} b={looseEnd} color={sourceColor(drag.source)} loose />}
        </svg>
        {sources.map((s, index) => {
          const linked = visibleConnections.find((c) => c.source === s.id);
          return <button type="button" className="patch-port patch-source" key={s.id} data-port={s.id}
            style={portStyle("source", index, s.color)} data-linked={!!linked || undefined}
            aria-pressed={selected === s.id} aria-label={`${s.label} source${linked ? `, connected to ${destinationLabel(linked.destination)}` : ""}. Select source`}
            onPointerDown={(e) => begin(e, s.id)} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel}
            onClick={(e) => { if (suppressClick.current && e.detail > 0) { suppressClick.current = false; return; } suppressClick.current = false; choose(s.id); }}>
            <span className="patch-port-label">{s.label}</span><span className="patch-jack" aria-hidden="true"><i /></span>
          </button>;
        })}
        {destinations.map((d, index) => {
          const linked = visibleConnections.find((c) => c.destination === d.id);
          const color = hovering === d.id && drag ? sourceColor(drag.source) : linked ? sourceColor(linked.source) : selected ? sourceColor(selected) : "#8b91a8";
          return <button type="button" className="patch-port patch-destination" key={d.id} data-port={d.id}
            style={portStyle("destination", index, color)} data-linked={!!linked || undefined} data-target={hovering === d.id || undefined}
            data-ready={!!selected || undefined} aria-pressed={!!linked}
            aria-label={selected ? `Connect ${sourceLabel(selected)} to ${d.label}` : linked ? `Disconnect ${sourceLabel(linked.source)} from ${d.label}` : `${d.label} destination. Select a source first`}
            disabled={!selected && !linked} onClick={() => useDestination(d.id)}>
            <span className="patch-jack" aria-hidden="true"><i /></span><span className="patch-port-label">{d.label}</span>
          </button>;
        })}
      </div>
      <div className="patch-foot">
        <span className="patch-status" role="status">{message}</span>
        <button type="button" className="patch-clear" disabled={!visibleConnections.length} onClick={() => { commit([]); setSelected(null); setMessage("All cables unplugged."); }}>
          Clear
        </button>
      </div>
    </div>
  );
}
