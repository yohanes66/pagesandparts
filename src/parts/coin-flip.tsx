import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./coin-flip.css";

export type CoinSide = "heads" | "tails";
type Props = {
  /** Total flip duration in milliseconds. */
  duration?: number;
  /** Minimum complete revolutions before the result appears. */
  turns?: number;
  metal?: "gold" | "silver";
  initialSide?: CoinSide;
  /** Called once when a deliberate flip settles; not on inspection drags. */
  onResult?: (side: CoinSide) => void;
  /** Optional self-playing demonstration. Never starts when motion is reduced. */
  auto?: boolean;
};

type Pose = { x: number; y: number; lift: number };
type Phase = "idle" | "flipping" | "spinning";
const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));
const finite = (value: number, fallback: number) => Number.isFinite(value) ? value : fallback;
const facing = ({x, y}: Pose) => {
  const dot = Math.cos(x * Math.PI / 180) * Math.cos(y * Math.PI / 180);
  return Math.abs(dot) < .15 ? "edge" : dot >= 0 ? "heads" : "tails";
};
const resting = (side: CoinSide): Pose => ({ x: -9, y: side === "heads" ? -24 : 156, lift: 0 });
const normalize = (degrees: number) => ((degrees + 180) % 360 + 360) % 360 - 180;
const positive = (degrees: number) => ((degrees % 360) + 360) % 360;
const ridges = Array.from({ length: 72 }, (_, i) => i * 5);

// Offset, not perspective-flat: two engraved metal faces and an actual ring of
// tangent facets make a closed cylinder. At a quarter turn the reeded edge is
// still present, even when both engraved faces are hidden by backface culling.
function Engraving({ reverse = false }: { reverse?: boolean }) {
  const relief = useId();
  return <svg className="coin-engraving" viewBox="0 0 128 128" aria-hidden="true">
    <defs><linearGradient id={relief} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--coin-relief-light)"/><stop offset=".48" stopColor="var(--coin-relief-mid)"/><stop offset="1" stopColor="var(--coin-relief-dark)"/></linearGradient></defs>
    <g fill="none" stroke="currentColor">
      <circle cx="64" cy="64" r="55.1" strokeWidth=".65" />
      <circle cx="64" cy="64" r="52.2" strokeWidth=".85" strokeDasharray=".8 2.35" />
      <circle cx="64" cy="64" r="42.4" strokeWidth=".65" />
      <path d="M20 64h5m78 0h5M64 20v5m0 78v5" strokeWidth=".9" />
      {Array.from({ length: 16 }, (_, n) => <path key={n} strokeWidth=".9" transform={`rotate(${n * 22.5} 64 64)`} d="M64 8.9v2.54" />)}
    </g>
    <g fill="currentColor" fontFamily="Georgia, 'Times New Roman', serif" textAnchor="middle">
      <text x="64" y="19.8" fontSize="6.5" fontWeight="600" letterSpacing="1.25">ATELIER</text>
      <text x="64" y="113" fontSize="6.3" fontWeight="600" letterSpacing=".9">EDITION I</text>
      <text x="64" y="101" fontSize="5.55" fontWeight="600" letterSpacing="1.45">{reverse ? "LUNA" : "SOL"}</text>
    </g>
    {reverse ? <g className="coin-emblem" fill={`url(#${relief})`} stroke="var(--coin-engraved)" strokeWidth=".65" strokeLinejoin="round">
      <path d="M74.8 32.8a32.2 32.2 0 1 0 20.5 50.1c-15.1 7.4-32.8.2-39.7-13.9-6.7-13.7 1.4-29.5 19.2-36.2Z" />
      <path d="M82 35l2.1 7.1 7.1 2.1-7.1 2.2-2.1 7.1-2.2-7.1-7.1-2.2 7.1-2.1ZM95 56l1.5 4.9 4.9 1.5-4.9 1.5-1.5 4.9-1.5-4.9-4.9-1.5 4.9-1.5Z"/>
      <circle cx="95.5" cy="33.5" r="1.4"/>
    </g> : <g className="coin-emblem" fill={`url(#${relief})`} stroke="var(--coin-engraved)" strokeWidth=".65" strokeLinejoin="round">
      <circle cx="64" cy="60" r="19.3"/>
      {Array.from({ length: 12 }, (_, n) => <path key={n} transform={`rotate(${n * 30} 64 60)`} d="M64 28.7 67.1 39.5 64 42l-3.1-2.5Z"/>)}
      <circle cx="64" cy="60" r="15.7" fill="none" stroke="var(--coin-highlight)" strokeWidth=".6" opacity=".8"/>
      <path d="M35 88h58l-4.4 2.4H39.4Z" opacity=".72"/>
    </g>}
  </svg>;
}

export function CoinFlip({ duration = 1150, turns = 3, metal = "gold", initialSide = "heads", onResult, auto = false }: Props) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [shown, setShown] = useState<CoinSide | "edge">(initialSide);
  const [dragging, setDragging] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [reduced, setReduced] = useState(false);
  const motion = useRef<HTMLSpanElement>(null);
  const rotor = useRef<HTMLSpanElement>(null);
  const shade = useRef<HTMLSpanElement>(null);
  const pose = useRef<Pose>(resting(initialSide));
  const mode = useRef<Phase>("idle");
  const raf = useRef(0);
  const suppressClick = useRef(false);
  const manuallyUsed = useRef(false);
  const pointer = useRef<{id: number; x: number; y: number; start: Pose; moved: boolean; width: number} | null>(null);
  const flipRef = useRef<() => void>(() => {});
  const callback = useRef(onResult);
  callback.current = onResult;
  const ms = clamp(finite(duration, 1150), 400, 4000);
  const revolutions = Math.round(clamp(finite(turns, 3), 1, 6));

  const update = (p: Pose, show = false) => {
    pose.current = p;
    if (motion.current) motion.current.style.transform = `translate3d(0,${-p.lift}em,0)`;
    if (rotor.current) rotor.current.style.transform = `rotateX(${p.x}deg) rotateY(${p.y}deg)`;
    if (shade.current) {
      shade.current.style.opacity = String(.64 - p.lift * .12);
      shade.current.style.transform = `translateX(-50%) scale(${1 - p.lift * .11})`;
    }
    if (show) setShown(facing(p));
  };
  const changeMode = (next: Phase) => { mode.current = next; setPhase(next); };
  const cancel = () => { cancelAnimationFrame(raf.current); raf.current = 0; };
  const stop = () => {
    cancel(); changeMode("idle");
    update({ x: normalize(pose.current.x), y: normalize(pose.current.y), lift: 0 }, true);
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const changed = () => {
      setReduced(mq.matches);
      if (mq.matches && mode.current !== "idle") stop();
    };
    changed();
    mq.addEventListener("change", changed);
    return () => {
      mq.removeEventListener("change", changed);
      cancel();
    };
  }, []);
  useEffect(() => {
    if (mode.current === "idle" && !pointer.current) {
      update(resting(initialSide), true);
      setAnnouncement("");
    }
  }, [initialSide]);

  const flip = () => {
    if (mode.current === "flipping" || pointer.current) return;
    cancel();
    const side: CoinSide = Math.random() < .5 ? "heads" : "tails";
    const target = resting(side);
    const finish = () => {
      update(target, true); changeMode("idle");
      setAnnouncement(`Coin shows ${side}.`);
      callback.current?.(side);
    };
    if (reduced) { finish(); return; }
    changeMode("flipping");
    setAnnouncement("");
    const from = { ...pose.current, x: normalize(pose.current.x), y: normalize(pose.current.y), lift: 0 };
    update(from);
    const end = from.x + revolutions * 360 + positive(target.x - from.x);
    // The narrow edge appears twice per revolution. A slight yaw and a
    // fall-off in angular speed make the last revolution read as a landing.
    const start = performance.now();
    const frame = (now: number) => {
      const t = clamp((now - start) / ms, 0, 1);
      const eased = t * (1.4 - .4 * t);
      const landed = t >= .84 ? Math.max(0, Math.sin((t - .84) / .16 * Math.PI) * .19) : 0;
      const airtime = clamp(t / .84, 0, 1);
      const lift = 2.15 * Math.sin(Math.PI * airtime) + landed;
      update({ x: from.x + (end - from.x) * eased,
        y: from.y + (target.y - from.y) * t + Math.sin(t * Math.PI * 2) * 32 * (1 - t),
        lift });
      if (t < 1) raf.current = requestAnimationFrame(frame); else finish();
    };
    raf.current = requestAnimationFrame(frame);
  };
  flipRef.current = flip;

  useEffect(() => {
    if (!auto || reduced) return;
    const timer = window.setInterval(() => {
      if (!manuallyUsed.current && mode.current === "idle" && !pointer.current) flipRef.current();
    }, Math.max(2500, ms + 1400));
    return () => window.clearInterval(timer);
  }, [auto, reduced, ms]);

  const userFlip = () => { manuallyUsed.current = true; flip(); };
  const toggleSpin = () => {
    manuallyUsed.current = true;
    if (mode.current === "flipping") return;
    if (mode.current === "spinning") { stop(); setAnnouncement("Rotation stopped."); return; }
    if (reduced) {
      update({ x: -9, y: pose.current.y + 180, lift: 0 }, true);
      setAnnouncement(`Coin shows ${facing(pose.current)}.`);
      return;
    }
    changeMode("spinning");
    const from = { ...pose.current };
    const started = performance.now();
    const frame = (now: number) => {
      const elapsed = (now - started) / 1000;
      update({ x: from.x + Math.sin(elapsed * 2.4) * 8, y: from.y + elapsed * 154, lift: 0 });
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
  };

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || mode.current === "flipping" || pointer.current) return;
    manuallyUsed.current = true; suppressClick.current = false;
    if (mode.current === "spinning") stop();
    pointer.current = {
      id: e.pointerId, x: e.clientX, y: e.clientY, start: { ...pose.current },
      moved: false, width: Math.max(1, e.currentTarget.getBoundingClientRect().width),
    };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* Synthetic demo pointer. */ }
    setDragging(true);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const g = pointer.current;
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (Math.hypot(dx, dy) > 4) g.moved = true;
    if (g.moved) update({ x: g.start.x - dy / g.width * 460, y: g.start.y + dx / g.width * 460, lift: 0 }, true);
  };
  const release = (e: PointerEvent<HTMLButtonElement>, cancelled = false) => {
    const g = pointer.current;
    if (!g || e.pointerId !== g.id) return;
    if (!cancelled) move(e);
    suppressClick.current = g.moved || cancelled;
    pointer.current = null;
    setDragging(false);
  };
  const key = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") suppressClick.current = false;
    const deltas: Record<string, [number, number]> = {
      ArrowUp: [-24, 0], ArrowDown: [24, 0], ArrowLeft: [0, -24], ArrowRight: [0, 24],
    };
    if (mode.current === "flipping" || (!(e.key in deltas) && e.key !== "Home")) return;
    e.preventDefault(); manuallyUsed.current = true;
    if (mode.current === "spinning") stop();
    if (e.key === "Home") update(resting(facing(pose.current) === "tails" ? "tails" : "heads"), true);
    else {
      const [x, y] = deltas[e.key];
      update({ x: pose.current.x + x, y: pose.current.y + y, lift: 0 }, true);
    }
  };
  const label = phase === "flipping" ? "Flipping…" : phase === "spinning" ? "Spinning…" : shown === "edge" ? "Edge" : shown === "heads" ? "Heads" : "Tails";

  return <section className="coin-flip" data-metal={metal} data-phase={phase} data-dragging={dragging || undefined} aria-label="3D coin">
    <header className="coin-header"><div><strong>Coin</strong><small>Collector’s edition</small></div><span className="coin-side"><i aria-hidden="true"/>{label}</span></header>
    <button className="coin-stage" type="button" aria-label="Flip coin. Drag or use arrow keys to turn it; Home returns to the current face."
      onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={e => release(e, true)}
      onLostPointerCapture={e => release(e, true)} onKeyDown={key} disabled={phase === "flipping"}
      onClick={() => { if (!suppressClick.current) userFlip(); suppressClick.current = false; }}>
      <span className="coin-floor-shadow" ref={shade} aria-hidden="true"/>
      <span className="coin-flight" ref={motion} aria-hidden="true">
        <span className="coin-rotor" ref={rotor} style={{transform: `rotateX(${resting(initialSide).x}deg) rotateY(${resting(initialSide).y}deg)`}}>
          <span className="coin-edge" aria-hidden="true">{ridges.map((angle, i) => <i key={angle} style={{"--edge-angle": `${angle}deg`, "--edge-tone": i % 4 ? "var(--coin-side-groove)" : "var(--coin-side-bright)"} as CSSProperties}/>)}</span>
          <span className="coin-face"><Engraving /></span>
          <span className="coin-face coin-reverse"><Engraving reverse /></span>
        </span>
      </span>
      <span className="coin-cue" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4 9a6 6 0 1 1 2.4 5m-2.5-9v4h4" /></svg>Drag to rotate</span>
    </button>
    <div className="coin-actions">
      <button className="coin-flip-button" type="button" disabled={phase === "flipping"} onClick={userFlip}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.7 13.1a5.8 5.8 0 0 0 9.7 1.4M15.3 6.9A5.8 5.8 0 0 0 5.6 5.5M14.7 10.5l-.3 4.5 4.3.3M5.3 9.5l.3-4.5-4.3-.3"/></svg>{phase === "flipping" ? "Flipping…" : "Flip coin"}</button>
      <button className="coin-spin-button" type="button" disabled={phase === "flipping"} aria-pressed={phase === "spinning"} onClick={toggleSpin}>{phase === "spinning" ? "Stop" : reduced ? "Turn" : "Spin"}</button>
    </div>
    <span className="coin-live" role="status">{announcement}</span>
  </section>;
}
