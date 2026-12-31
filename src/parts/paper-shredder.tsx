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
// Fixed, slightly irregular strips of the sheet: stable across renders and on the server.
const strips = [
  [24, -2.2, 31, 1.65], [29, -1.7, -36, 1.85], [34, -1.3, 48, 2.2],
  [39, -0.8, -19, 1.6], [44, 0.4, 42, 2.1], [48, 0.5, -54, 1.7],
  [52, -0.3, 26, 2.3], [57, 0.8, -44, 2], [62, 1.2, 47, 1.5],
  [67, 1.7, -32, 2.3], [72, 2.2, 21, 1.8], [76, 1.4, -23, 1.35],
] as const;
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
      <div className="ps-guide" aria-hidden="true"><span>Confidential</span><span>01</span></div>
      <div className="ps-device" aria-hidden="true">
        <div className="ps-side" />
        <div className="ps-bin">
          <span className="ps-bin-glass" />
          <div className="ps-strips">
            {strips.map(([left, drift, turn, length], i) => (
              <i key={i} style={{
                "--ps-left": `${left}%`, "--ps-drift": `${drift}em`, "--ps-turn": `${turn}deg`,
                "--ps-length": `${length}em`, "--ps-delay": i * 0.025,
                "--ps-rest": `${(i % 3) * 0.27}em`,
              } as CSSProperties} />
            ))}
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
