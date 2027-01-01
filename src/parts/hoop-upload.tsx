import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "./hoop-upload.css";

export type UploadFile = { name: string; size?: string; source?: File };
type UploadContext = { signal: AbortSignal; reportProgress: (fraction: number) => void };
type Props = {
  file?: UploadFile;
  /** Supply an initial queue, or choose multiple files using the local file picker. */
  files?: UploadFile[];
  onFilesChange?: (files: UploadFile[]) => void;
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
const defaultFile: UploadFile = { name: "Courtside.png", size: "2.4 MB" };
const formatSize = (bytes: number) => bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : bytes >= 1024 ? `${Math.round(bytes / 1024)} KB` : `${bytes} B`;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

function pause(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) { reject(new DOMException("Aborted", "AbortError")); return; }
    const cancel = () => { clearTimeout(timer); reject(new DOMException("Aborted", "AbortError")); };
    const timer = setTimeout(() => { signal.removeEventListener("abort", cancel); resolve(); }, ms);
    signal.addEventListener("abort", cancel, { once: true });
  });
}

export function HoopUpload({ file: initialFile, files, duration = 1400, flightDuration = 540, fail = false, onUpload, onComplete, onFilesChange }: Props) {
  const initial = files?.length ? files : [initialFile ?? defaultFile];
  const suppliedKey = JSON.stringify(initial.map(f => [f.name, f.size, f.source?.lastModified]));
  const [queue, setQueue] = useState<UploadFile[]>(initial);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(false);
  const file = queue[index] ?? queue[0] ?? defaultFile;
  const picker = useRef<HTMLInputElement>(null);
  const queueList = useRef<HTMLUListElement>(null);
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
  const aimed = dragging && Math.abs(offset.x) < 2.7 && offset.y < -6.2;
  const completeCount = index + Number(phase === "scored");
  const extension = file.name.includes(".") ? file.name.split(".").pop()!.slice(0,5).toUpperCase() : "FILE";

  useEffect(() => {
    setQueue(initial); setIndex(0); setPicked(false);
    setPhase("ready");
    setProgress(0);
    setOffset({ x: 0, y: 0 });
    drag.current = null;
    setDragging(false);
    return () => { active.current?.abort(); active.current = null; };
  }, [suppliedKey]);
  useEffect(() => {
    const list = queueList.current, row = list?.children[index] as HTMLElement | undefined;
    if (!list || !row) return;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
  }, [index, queue.length]);

  const resetFlight = () => {
    active.current?.abort();
    active.current = null;
    drag.current = null;
    setDragging(false);
    setPhase("ready");
    setProgress(0);
    setOffset({ x: 0, y: 0 });
  };

  const replay = () => { resetFlight(); setIndex(0); };
  const nextFile = () => { resetFlight(); setIndex(i => Math.min(i + 1, queue.length - 1)); };
  const chooseFiles = (selected: FileList | null) => {
    if (!selected?.length || busy) return;
    const next = Array.from(selected).map(source => ({ name: source.name, size: formatSize(source.size), source }));
    resetFlight(); setQueue(next); setIndex(0); setPicked(true);
    onFilesChange?.(next);
  };

  const shoot = async (_direct = false) => {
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
    setPhase(calm ? "waiting" : "flying");

    // Complete the shot to the court independently of network latency.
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
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* A synthetic demo pointer may not exist. */ }
    drag.current = { id: e.pointerId, startX: e.clientX, startY: e.clientY, em: parseFloat(getComputedStyle(court.current).fontSize) || 16, x: 0, y: 0 };
    setDragging(true);
  };
  const release = (e: PointerEvent<HTMLButtonElement>, cancelled = false) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!cancelled) {
      d.x = clamp((e.clientX - d.startX) / d.em, -7.6, 7.6);
      d.y = clamp((e.clientY - d.startY) / d.em, -8.8, .9);
      setOffset({ x: d.x, y: d.y });
    }
    drag.current = null;
    setDragging(false);
    const moved = Math.hypot(d.x, d.y) > 0.45;
    if (moved || cancelled) suppressClick.current = true;
    if (!cancelled && moved && (d.y < -0.4 || Math.abs(d.x) > 1.2)) void shoot(d.y < -6.2 && Math.abs(d.x) < 2.7);
    else setOffset({ x: 0, y: 0 });
  };
  const title = busy ? "Uploading…" : phase === "scored" ? (completeCount === queue.length ? "All files uploaded" : "File uploaded") : phase === "missed" ? "Upload failed" : aimed ? "Release to upload" : "Ready to upload";
  const percent = phase === "scored" ? 100 : Math.round(progress * 100);

  return (
    <section className="hoop-upload" aria-label="Hoop file upload" data-phase={phase} data-dragging={dragging || undefined} data-aimed={aimed || undefined}
      style={{ "--flight-ms": `${shotMs}ms`, "--swish-ms": `${shotMs * 750 / 540}ms`, "--net-ms": `${shotMs * 600 / 540}ms`, "--net-delay": `${shotMs * 100 / 540}ms` } as CSSProperties}>
      <div className="hoop-heading">
        <div><b>Upload files</b><small>{completeCount} of {queue.length} uploaded</small></div>
        <button className="hoop-choose" type="button" disabled={busy} onClick={() => picker.current?.click()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> Choose files
        </button>
        <input ref={picker} type="file" multiple hidden aria-label="Choose multiple files" onChange={e => { chooseFiles(e.target.files); e.target.value = ""; }} />
      </div>
      <ul className="hoop-queue" ref={queueList} aria-label="Upload queue">
        {queue.map((entry, i) => {
          const done = i < index || (i === index && phase === "scored"), current = i === index && !done;
          return <li key={i} data-current={current || undefined} data-done={done || undefined} aria-current={current ? "true" : undefined}>
            <span className="hoop-file-icon" aria-hidden="true">
              {done ? <svg viewBox="0 0 24 24"><path d="m5 12 4 4 10-10"/></svg> : <svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 16h6"/></svg>}
            </span>
            <span className="hoop-file-name"><b title={entry.name}>{entry.name}</b>{entry.size && <small>{entry.size}</small>}</span>
            <span className="hoop-percent">{done ? "Done" : current ? `${percent}%` : "Queued"}</span>
            {current && busy && <span className="hoop-row-progress" role="progressbar" aria-label={`Upload progress for ${entry.name}`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} style={{ "--p": progress } as CSSProperties} />}
          </li>;
        })}
      </ul>
      <div className="hoop-court" ref={court} style={{ "--dx": `${offset.x}em`, "--dy": `${offset.y}em`, "--shadow-scale": clamp(1 + offset.y * .055, .45, 1), "--shadow-opacity": clamp(1 + offset.y * .045, .5, 1) } as CSSProperties}>
        <svg className="hoop-court-lines" viewBox="0 0 336 176" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 126H336M70 176a98 98 0 0 1 196 0M128 176v-39h80v39M128 137a40 25 0 0 1 80 0" />
          <path d="M46 176v-14m8-4h4M290 176v-14m-8-4h-4" />
        </svg>
        <div className="hoop-stand" aria-hidden="true"><i/><b/></div>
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
        <button type="button" className="hoop-shot" aria-label={phase === "missed" ? `Retry upload of ${file.name}` : `Drag or press to upload ${file.name}`}
          aria-disabled={busy || phase === "scored"} tabIndex={busy || phase === "scored" ? -1 : 0}
          onPointerDown={down} onPointerMove={track} onPointerUp={e => release(e)} onPointerCancel={e => release(e, true)}
          onLostPointerCapture={e => release(e, true)}
          onClick={() => {
            if (suppressClick.current) { suppressClick.current = false; return; }
            if (phase === "missed") setOffset({ x: 0, y: 0 });
            void shoot();
          }}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path d="M17 7h45l22 22v61a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4z" fill="#fffdf6" stroke="#c8c0ad" strokeWidth="2"/>
            <path d="M62 7v18a4 4 0 0 0 4 4h18" fill="#e4e6ed" stroke="#c8c0ad" strokeWidth="1.5" strokeLinejoin="round"/>
            <rect x="30" y="38" width="34" height="23" rx="4" fill="#ffdfbc"/>
            <path d="M36 56l9-9 6 6 5-4 5 7M57 44h.1" fill="none" stroke="#a45b2e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <text x="50" y="79" fontSize="12" fontFamily="system-ui,sans-serif" fontWeight="700" textAnchor="middle" fill="#55586b">{extension}</text>
          </svg>
        </button>
        <span className="hoop-rim-front" aria-hidden="true"/><span className="hoop-net-front" aria-hidden="true"><svg viewBox="0 0 100 45" fill="none"><path d="M4 1 24 43Q50 49 76 43L96 1M4 1 49 44 96 1M18 1 68 44M82 1 32 44M35 2 79 35M65 2 21 35" stroke="#fff5e5" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/><path d="M4 1Q50 12 96 1" stroke="#f6b861" strokeWidth="2.5"/></svg></span>
        {phase === "scored" && <span className="hoop-badge" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-8" /></svg></span>}
        {phase === "missed" && <span className="hoop-error" aria-hidden="true">!</span>}
      </div>
      <div className="hoop-foot">
        <div className="hoop-state"><b role="status">{title}</b><span>{phase === "ready" ? (aimed ? "Release at the ring" : "Drag file up, then release") : busy ? `${percent}% · ${file.name}` : phase === "scored" ? `${completeCount} of ${queue.length} uploaded` : "Retry this file"}</span></div>
        {phase === "scored" ? <button type="button" className="hoop-reset" onClick={index < queue.length - 1 ? nextFile : picked || onUpload ? () => picker.current?.click() : replay}>{index < queue.length - 1 ? "Next file" : picked || onUpload ? "Choose files" : "Replay"}</button>
          : phase === "missed" ? <button type="button" className="hoop-reset" onClick={() => { setOffset({ x: 0, y: 0 }); void shoot(); }}>Retry</button>
          : <button type="button" className="hoop-reset" disabled={busy} onClick={() => void shoot()}>{busy ? "Uploading…" : "Upload"}</button>}
      </div>
    </section>
  );
}
