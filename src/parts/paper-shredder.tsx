import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "./paper-shredder.css";

type Props = {
  filename?: string;
  /** Time it takes for the sheet to pass through the cutter, in ms. */
  duration?: number;
  /** The parent decides what deleting and restoring actually mean. This is only an interaction. */
  onShred?: (filename: string) => void;
  onUndo?: (filename: string) => void;
};

type Position = { x: number; y: number };
const zero = { x: 0, y: 0 };
// Fixed, slightly irregular ribbons: stable across renders and on the server. One unit is a tenth of an em.
const wave = (x: number, y: number, length: number, bend: number) =>
  `M${x.toFixed(1)} ${y.toFixed(1)}q${bend.toFixed(1)} ${(length / 4).toFixed(1)} 0 ${(length / 2).toFixed(1)}t0 ${(length / 2).toFixed(1)}`;
/** What hangs out of the cutter: the sheet, still side by side but in ribbons. */
const ribbons = Array.from({ length: 19 }, (_, i) => wave(39.5 + i * 3.7, -4, 46 + Math.sin(i * 2.3) * 5, Math.sin(i * 1.9) * 1.5));
/** What lies in the bin: the same ribbons, curled up in a heap that is highest in the middle. */
const curls = Array.from({ length: 46 }, (_, i) => {
  const x = 14 + ((i * 47) % 118), from = Math.abs(x - 73) / 73;
  const length = 24 + ((i * 13) % 17);
  return {
    d: wave(0, -length / 2, length, (i % 2 ? 1 : -1) * (5 + ((i * 7) % 8))),
    x, y: 50 - (i / 46) * 24 * (1 - from * from * .8), turn: 90 + Math.sin(i * 2.39) * 48, delay: .12 + (i / 46) * .62,
  };
});
const clamp = (x: number, low: number, high: number) => Math.max(low, Math.min(high, x));

export function PaperShredder({ filename = "Project brief.pdf", duration = 1450, onShred, onUndo }: Props) {
  const [phase, setPhase] = useState<"ready" | "feeding" | "shredded">("ready");
  const [at, setAt] = useState<Position>(zero);
  const [held, setHeld] = useState(false);
  const phaseRef = useRef(phase);
  const position = useRef<Position>(zero);
  const drag = useRef<{ id: number; x: number; y: number; em: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sheet = useRef<HTMLButtonElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const time = Math.max(250, Number.isFinite(duration) ? duration : 1450);
  const ready = held && at.y >= 1.1 && Math.abs(at.x) <= 3.1;

  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current); }, []);

  const place = (point: Position) => {
    position.current = point;
    setAt(point);
  };
  const clearDrag = () => {
    drag.current = null;
    setHeld(false);
  };

  const shred = () => {
    if (phaseRef.current !== "ready") return;
    const hadFocus = typeof document !== "undefined" && document.activeElement === sheet.current;
    clearDrag();
    phaseRef.current = "feeding";
    setPhase("feeding");
    // Preserve the point where the sheet was released as the start of the feed.
    const motion = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : time;
    if (hadFocus) action.current?.focus({ preventScroll: true });
    timer.current = setTimeout(() => {
      timer.current = null;
      phaseRef.current = "shredded";
      setPhase("shredded");
      onShred?.(filename);
    }, motion);
  };

  const undo = () => {
    if (phaseRef.current !== "shredded") return;
    phaseRef.current = "ready";
    place(zero);
    setPhase("ready");
    onUndo?.(filename);
  };
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button || phaseRef.current !== "ready") return;
    suppressClick.current = false;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* The native touch may already be implicitly captured. */ }
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      em: parseFloat(getComputedStyle(e.currentTarget).fontSize) || 16,
      moved: false,
    };
    setHeld(true);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const from = drag.current;
    if (!from || from.id !== e.pointerId) return;
    const next = { x: clamp((e.clientX - from.x) / from.em, -7.5, 7.5), y: clamp((e.clientY - from.y) / from.em, -0.7, 3.2) };
    if (Math.hypot(next.x, next.y) > 0.3) from.moved = true;
    place(next);
  };
  const up = (e: PointerEvent<HTMLButtonElement>) => {
    const from = drag.current;
    if (!from || from.id !== e.pointerId) return;
    // A click is also generated after releasing the pointer. Never count a cancelled drag as a click.
    suppressClick.current = from.moved;
    const point = position.current;
    if (from.moved && point.y >= 1.1 && Math.abs(point.x) <= 3.1) shred();
    else { clearDrag(); place(zero); }
  };
  const cancel = () => {
    if (drag.current) suppressClick.current = true;
    clearDrag();
    if (phaseRef.current === "ready") place(zero);
  };

  return (
    <div className="ps-shredder" data-state={phase} data-held={held || undefined} data-ready={ready || undefined}
      style={{ "--ps-duration": `${time}ms`, "--ps-x": `${at.x}em`, "--ps-y": `${at.y}em` } as CSSProperties}>
      <div className="ps-device" aria-hidden="true">
        <div className="ps-side" />
        <div className="ps-bin">
          <span className="ps-bin-glass" />
          <div className="ps-strips">
            <svg viewBox="0 0 146 56" preserveAspectRatio="xMidYMax slice" fill="none">
              <g className="ps-heap">{curls.map((c, i) => (
                <g key={i} style={{ "--ps-at": `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) rotate(${c.turn.toFixed(0)}deg)`, "--ps-from": `translate(${(c.x * .5 + 36).toFixed(1)}px,-26px) rotate(${(c.turn * .2).toFixed(0)}deg)`, "--ps-delay": c.delay } as CSSProperties}>
                  <path d={c.d} /><path d={c.d} />
                </g>
              ))}</g>
              <g className="ps-curtain">{ribbons.map((d, i) => <g key={i} style={{ "--ps-i": i } as CSSProperties}><path d={d} /><path d={d} /></g>)}</g>
            </svg>
          </div>
          <div className="ps-bin-base" />
        </div>
        <div className="ps-top" />
        <div className="ps-slot" />
        <div className="ps-front">
          <div className="ps-brand"><span className="ps-led" /><span>SHRED<span>·</span>01</span></div>
          <span className="ps-vents"><i/><i/><i/></span>
          <svg viewBox="0 0 24 24" fill="none"><path d="M12 2v6m4-4a8 8 0 1 1-8 0" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"/></svg>
        </div>
      </div>
      <button type="button" className="ps-sheet" ref={sheet} disabled={phase !== "ready"}
        aria-label={`Shred ${filename}`} onPointerDown={down} onPointerMove={move} onPointerUp={up}
        onPointerCancel={cancel} onLostPointerCapture={() => { if (drag.current) cancel(); }}
        onClick={(e) => { if (!suppressClick.current || e.detail === 0) shred(); suppressClick.current = false; }}>
        <span className="ps-paper">
          <span className="ps-fold" />
          <span className="ps-paper-icon"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 15h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
          <b>{filename}</b>
          <span className="ps-paper-lines" aria-hidden="true"><i/><i/><i/></span>
          <span className="ps-paper-mark" aria-hidden="true">PRIVATE</span>
        </span>
      </button>
      {/* In front of the sheet: the light fades while the paper sinks between the lips of the slot. */}
      <span className="ps-mouth" aria-hidden="true" />
      <div className="ps-foot">
        <div className="ps-copy" role="status" aria-live="polite">
          <b>{phase === "ready" ? "Ready to shred" : phase === "feeding" ? "Shredding…" : "File removed"}</b>
          <span>{phase === "ready" ? "Drag the file into the slot" : phase === "feeding" ? "Pulling the sheet through" : "You can still undo this"}</span>
        </div>
        <button type="button" ref={action} className="ps-action" aria-disabled={phase === "feeding" || undefined}
          onClick={() => phase === "shredded" ? undo() : shred()}>
          {phase === "shredded" && <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 10h8a6 6 0 1 1 0 12M5 10l5-5M5 10l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -2)"/></svg>}
          {phase === "ready" ? "Shred" : phase === "feeding" ? "Shredding…" : "Undo"}
        </button>
      </div>
    </div>
  );
}
