import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "./hoop-upload.css";

type UploadFile = { name: string; size?: string };
type UploadContext = { signal: AbortSignal; reportProgress: (fraction: number) => void };
type Props = {
  file?: UploadFile;
  /** Duration of the local demonstration, in milliseconds. */
  duration?: number;
  /** Time for the initial arc in milliseconds; the swish and miss scale with it. */
  flightDuration?: number;
  /** Demonstrate a retryable failure without sending a file. */
  fail?: boolean;
  /** Connect your own uploader to this callback. The signal cancels an interrupted upload. */
  onUpload?: (file: UploadFile, context: UploadContext) => Promise<void>;
  onComplete?: (file: UploadFile) => void;
};

type Phase = "ready" | "flying" | "waiting" | "scored" | "missed";
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

function pause(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) { reject(new DOMException("Aborted", "AbortError")); return; }
    const cancel = () => { clearTimeout(timer); reject(new DOMException("Aborted", "AbortError")); };
    const timer = setTimeout(() => { signal.removeEventListener("abort", cancel); resolve(); }, ms);
    signal.addEventListener("abort", cancel, { once: true });
  });
}

export function HoopUpload({ file = { name: "Courtside.png", size: "2.4 MB" }, duration = 1400, flightDuration = 540, fail = false, onUpload, onComplete }: Props) {
  const flightMs = clamp(Number.isFinite(flightDuration) ? flightDuration : 540, 100, 6000);
  const [shotMs, setShotMs] = useState(flightMs);
  const [phase, setPhase] = useState<Phase>("ready");
  const [progress, setProgress] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const court = useRef<HTMLDivElement>(null);
  const active = useRef<AbortController | null>(null);
  const drag = useRef<{ id: number; startX: number; startY: number; em: number; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const busy = phase === "flying" || phase === "waiting";

  useEffect(() => {
    setPhase("ready");
    setProgress(0);
    setOffset({ x: 0, y: 0 });
    drag.current = null;
    setDragging(false);
    return () => { active.current?.abort(); active.current = null; };
  }, [file.name, file.size]);

  const reset = () => {
    active.current?.abort();
    active.current = null;
    drag.current = null;
    setDragging(false);
    setPhase("ready");
    setProgress(0);
    setOffset({ x: 0, y: 0 });
  };

  const shoot = async () => {
    if (active.current || (phase !== "ready" && phase !== "missed")) return;
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const launch = calm ? 0 : flightMs;
    // Capture the duration at release so tuning mid-flight cannot desynchronise the result.
    setShotMs(flightMs);
    const reportProgress = (fraction: number) => {
      if (!signal.aborted) setProgress(p => Math.max(p, clamp(Number.isFinite(fraction) ? fraction : 0, 0, 1)));
    };
    setDragging(false);
    setProgress(0);
    setPhase("flying");

    // Hold just above the hoop until the uploader reports success.
    // The flight and the request are independent, and both must finish before scoring.
    const travel = pause(launch, signal).then(() => { if (!signal.aborted) setPhase("waiting"); });
    const request = async () => {
      if (onUpload) {
        await onUpload(file, { signal, reportProgress });
      } else {
        const steps = 12;
        for (let i = 1; i <= steps; i++) {
          await pause(clamp(duration, 100, 10000) / steps, signal);
          if (fail && i > 8) throw new Error("Demo upload failed");
          reportProgress(i / steps);
        }
      }
    };
    try {
      // Even on error, complete the shot's initial arc before the rejection bounce.
      const result = await Promise.allSettled([travel, request()]);
      if (signal.aborted) return;
      if (result[1].status === "rejected") { setPhase("missed"); return; }
      setProgress(1);
      setPhase("scored");
      onComplete?.(file);
    } finally {
      if (active.current === controller) active.current = null;
    }
  };

  const track = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.x = clamp((e.clientX - d.startX) / d.em, -7.6, 7.6);
    d.y = clamp((e.clientY - d.startY) / d.em, -8.8, .9);
    setOffset({ x: d.x, y: d.y });
  };
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    suppressClick.current = false;
    if (phase !== "ready" || !court.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, startX: e.clientX, startY: e.clientY, em: parseFloat(getComputedStyle(court.current).fontSize) || 16, x: 0, y: 0 };
    setDragging(true);
  };
  const release = (e: PointerEvent<HTMLButtonElement>, cancelled = false) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    const moved = Math.hypot(d.x, d.y) > 0.6;
    if (moved) suppressClick.current = true;
    if (!cancelled && moved && (d.y < -0.5 || d.x > 1.2)) void shoot();
    else setOffset({ x: 0, y: 0 });
  };
  const title = busy ? "Uploading…" : phase === "scored" ? "Nice shot!" : phase === "missed" ? "Upload missed" : "Ready to upload";
  const percent = phase === "scored" ? 100 : Math.round(progress * 100);

  return (
    <section className="hoop-upload" aria-label="Basketball file upload" data-phase={phase} data-dragging={dragging || undefined}
      style={{ "--flight-ms": `${shotMs}ms`, "--swish-ms": `${shotMs * 750 / 540}ms`, "--net-ms": `${shotMs * 600 / 540}ms`, "--net-delay": `${shotMs * 100 / 540}ms` } as CSSProperties}>
      <div className="hoop-file">
        <span className="hoop-file-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 16l3-4 3 4z" /></svg>
        </span>
        <span className="hoop-file-name"><b>{file.name}</b>{file.size && <small>{file.size}</small>}</span>
        <span className="hoop-percent" aria-hidden="true">{percent}%</span>
      </div>
      <div className="hoop-court" ref={court} style={{ "--dx": `${offset.x}em`, "--dy": `${offset.y}em`, "--shadow-scale": clamp(1 + offset.y * .055, .45, 1), "--shadow-opacity": clamp(1 + offset.y * .045, .5, 1) } as CSSProperties}>
        <svg className="hoop-court-lines" viewBox="0 0 336 176" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 126H336M70 176a98 98 0 0 1 196 0M128 176v-39h80v39M128 137a40 25 0 0 1 80 0" />
          <path d="M46 176v-14m8-4h4M290 176v-14m-8-4h-4" />
        </svg>
        <div className="hoop-backboard" aria-hidden="true">
          <svg viewBox="0 0 160 118">
            <path d="M69 22h13v87H69z" fill="#bbbcc4" stroke="#979aa6" strokeWidth="1.1"/>
            <rect x="15" y="8" width="116" height="62" rx="7" fill="#c6ccd7" transform="translate(4 4)"/>
            <rect x="15" y="8" width="116" height="62" rx="7" fill="#f9fbff" stroke="#9da6b8" strokeWidth="2"/>
            <path d="M21 16H123V62H21Z" fill="none" stroke="#e4e8f0" strokeWidth="1.2"/>
            <rect x="53" y="29" width="42" height="28" rx="2" fill="none" stroke="#e46e40" strokeWidth="2.7"/>
            <path d="M50 70h48M57 83c4 13 10 21 17 22 7-1 13-9 17-22" fill="none" stroke="#bbc3cf" strokeWidth="2"/>
            <path d="M51 73l12 27 11-27 11 27 12-27M55 81l30 19M93 81l-30 19" fill="none" stroke="#fff" strokeWidth="2.3" strokeLinejoin="round"/>
            <ellipse cx="74" cy="72" rx="26" ry="6.5" fill="none" stroke="#a94621" strokeWidth="6"/>
            <ellipse cx="74" cy="70" rx="26" ry="6.5" fill="none" stroke="#f38a49" strokeWidth="4.5"/>
          </svg>
        </div>
        <svg className="hoop-aim" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V3M5 10l7-7 7 7" /></svg>
        <div className="hoop-ball-shadow" aria-hidden="true"/>
        <button type="button" className="hoop-shot" aria-label={phase === "missed" ? `Retry upload of ${file.name}` : `Shoot to upload ${file.name}`}
          aria-disabled={busy || phase === "scored"} tabIndex={busy || phase === "scored" ? -1 : 0}
          onPointerDown={down} onPointerMove={track} onPointerUp={e => release(e)} onPointerCancel={e => release(e, true)}
          onLostPointerCapture={e => release(e, true)}
          onClick={() => {
            if (suppressClick.current) { suppressClick.current = false; return; }
            if (phase === "missed") setOffset({ x: 0, y: 0 });
            void shoot();
          }}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <g fill="none" stroke="#6b3924" strokeWidth="3.4" strokeLinecap="round">
              <path d="M-1 48Q50 29 101 53"/>
              <path d="M41-1Q25 50 59 101"/>
              <path d="M5 14Q25 40 14 74"/>
              <path d="M77 2Q58 50 97 80"/>
            </g>
            <g fill="none" stroke="#f7ba82" strokeWidth="1" opacity=".43"><path d="M0 45Q50 26 101 50"/><path d="M44 0Q28 50 62 100"/></g>
          </svg>
        </button>
        <span className="hoop-net-front" aria-hidden="true"><svg viewBox="0 0 80 40"><path d="M13 5Q40 19 67 5" fill="none" stroke="#f38a49" strokeWidth="5" strokeLinecap="round"/><path d="M16 9l10 23 14-21 14 21 10-23M20 17l34 15M60 17L26 32" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" /></svg></span>
        {phase === "scored" && <span className="hoop-badge" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-8" /></svg></span>}
        {phase === "missed" && <span className="hoop-error" aria-hidden="true">!</span>}
      </div>
      <div className="hoop-foot">
        <div className="hoop-state"><b role="status">{title}</b><span>{phase === "ready" ? "Drag or tap the ball" : busy ? "Wait for the swish" : phase === "scored" ? "File uploaded" : "Try uploading again"}</span></div>
        {phase === "scored" ? <button type="button" className="hoop-reset" onClick={reset}>Replay</button>
          : phase === "missed" ? <button type="button" className="hoop-reset" onClick={() => { setOffset({ x: 0, y: 0 }); void shoot(); }}>Retry</button>
          : <div className="hoop-progress" role="progressbar" aria-label="Upload progress" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><span style={{ "--p": progress } as CSSProperties}/></div>}
      </div>
    </section>
  );
}
