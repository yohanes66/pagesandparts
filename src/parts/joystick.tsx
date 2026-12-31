import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./joystick.css";

type Props = {
  label: string;
  /** Both go from -1 to 1, right and down are positive. 0, 0 means it was let go. */
  onMove?: (x: number, y: number) => void;
  /** How far the thumb can go, in em. */
  reach?: number;
  /** Time to swing back to the middle, in ms. */
  springBack?: number;
};

export function Joystick({ label, onMove, reach = 2.4, springBack = 420 }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const [on, setOn] = useState(false);
  const contact = useRef<number | null>(null);
  const keys = useRef(new Set<string>());

  const go = (x: number, y: number) => {
    // Never further than the rim, whatever the pointer does.
    const far = Math.max(1, Math.hypot(x, y));
    const next = { x: x / far, y: y / far };
    setAt(next);
    onMove?.(next.x, next.y);
  };
  const track = (e: PointerEvent) => {
    const box = root.current!.getBoundingClientRect();
    const em = parseFloat(getComputedStyle(root.current!).fontSize) * reach;
    go((e.clientX - box.x - box.width / 2) / em, (e.clientY - box.y - box.height / 2) / em);
  };
  const letGo = () => { contact.current = null; keys.current.clear(); setOn(false); go(0, 0); };
  const release = (e: PointerEvent) => { if (contact.current === e.pointerId) letGo(); };
  const key = (e: KeyboardEvent, down: boolean) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    if (e.repeat) return;
    if (down) keys.current.add(e.key); else keys.current.delete(e.key);
    const has = (name: string) => Number(keys.current.has(name));
    setOn(keys.current.size > 0);
    go(has("ArrowRight") - has("ArrowLeft"), has("ArrowDown") - has("ArrowUp"));
  };

  const power = Math.hypot(at.x, at.y);
  return (
    <div
      ref={root}
      className="stick"
      role="application"
      aria-roledescription="joystick"
      aria-label={`${label}. Hold the arrow keys`}
      tabIndex={0}
      data-on={on || undefined}
      style={{ "--x": `${at.x * reach}em`, "--y": `${at.y * reach}em`, "--power": power, "--way": `${Math.atan2(at.y, at.x)}rad`, "--back": `${springBack}ms` } as CSSProperties}
      onPointerDown={(e) => { if (e.button || (e.isTrusted && !e.isPrimary)) return; contact.current = e.pointerId; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* The native touch may already be implicitly captured. */ } setOn(true); track(e); }}
      onPointerMove={(e) => contact.current === e.pointerId && track(e)}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={e => { if (e.target === e.currentTarget) release(e); }}
      onBlur={letGo}
      onKeyDown={(e) => key(e, true)}
      onKeyUp={(e) => key(e, false)}
    >
      <i className="stick-way" />
      <i className="stick-thumb" />
    </div>
  );
}
