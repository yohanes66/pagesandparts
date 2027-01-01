import { useEffect, useId, useRef, useState, type CSSProperties, type DragEvent, type PointerEvent } from "react";
import "./toilet-delete.css";

export type ToiletFile = { name: string; size?: string; source?: File };
export type ToiletDeleteProps = {
  /** Local files or fictional file descriptors. Nothing is read from disk. */
  files?: ToiletFile[];
  /** Length of the simulated flush, in milliseconds. */
  duration?: number;
  /** Play the fictional preview only; never auto-flush supplied files or call deletion callbacks. */
  auto?: boolean;
  /** Called with the descriptors after a user explicitly flushes. The host decides what to do. */
  onFlush?: (files: ToiletFile[]) => void;
  onUndo?: (files: ToiletFile[]) => void;
  onFilesChange?: (files: ToiletFile[]) => void;
};
type Entry = { id: number; file: ToiletFile };
const sampleFiles: ToiletFile[] = [{ name: "Old-mockup.fig", size: "2.8 MB" }, { name: "Draft-notes.pdf", size: "340 KB" }, { name: "Export-v1.png", size: "1.2 MB" }];
const fileSize = (bytes: number) => bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : bytes >= 1024 ? `${Math.round(bytes / 1024)} KB` : `${bytes} B`;
const numberWord = (n: number) => `${n} file${n === 1 ? "" : "s"}`;
const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function FileGlyph() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 15h5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

/** A local, reversible delete animation. The demo never deletes or uploads actual disk files. */
export function ToiletDelete({ files, duration = 1700, auto = false, onFlush, onUndo, onFilesChange }: ToiletDeleteProps) {
  const initial = files ?? sampleFiles;
  const key = JSON.stringify(initial.map(f => [f.name, f.size, f.source?.lastModified]));
  const seq = useRef(initial.length);
  const [entries, setEntries] = useState<Entry[]>(() => initial.map((file, id) => ({ file, id })));
  const [staged, setStaged] = useState<number[]>([]);
  const [deleted, setDeleted] = useState<Entry[]>([]);
  const [phase, setPhase] = useState<"ready" | "flushing" | "done">("ready");
  const [manual, setManual] = useState(false);
  const [dragged, setDragged] = useState<{ id: number; x: number; y: number; aimed: boolean } | null>(null);
  const [external, setExternal] = useState(false);
  const root = useRef<HTMLElement>(null);
  const bowl = useRef<HTMLButtonElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const operation = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busy = useRef(false);
  const pointer = useRef<{ id: number; file: number; x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const chooser = useRef<HTMLButtonElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const focusUndo = useRef(false);
  const [flushMs, setFlushMs] = useState(duration);
  const uid = useId().replace(/:/g, "");
  const url = (name: string) => `url(#${uid}-${name})`;
  const isBusy = phase === "flushing";
  const inBowl = entries.filter(e => staged.includes(e.id));
  const queued = entries.filter(e => !staged.includes(e.id));
  const visualFiles = inBowl.slice(0, 4);
  const autoplay = auto && !files && !onFlush && !onUndo && !onFilesChange && !manual;

  useEffect(() => {
    if (operation.current) clearTimeout(operation.current);
    operation.current = null; busy.current = false;
    seq.current = initial.length; setEntries(initial.map((file, id) => ({ file, id })));
    setPhase("ready"); setStaged([]); setDeleted([]); setManual(false);
    return () => { if (operation.current) clearTimeout(operation.current); operation.current = null; busy.current = false; };
  }, [key]);

  const update = (next: Entry[]) => {
    setEntries(next);
    onFilesChange?.(next.map(e => e.file));
  };
  const stage = (id: number) => {
    if (busy.current) return;
    setPhase("ready");
    setStaged(s => s.includes(id) ? s : [...s, id]);
  };
  const toggle = (id: number) => {
    setManual(true);
    if (busy.current) return;
    setPhase("ready");
    setStaged(s => s.includes(id) ? s.filter(i => i !== id) : [...s, id]);
  };
  const remove = (id: number) => {
    setManual(true);
    if (busy.current) return;
    setStaged(s => s.filter(i => i !== id));
    // Remove only from the local candidate list; do not call the flush callback.
    update(entries.filter(e => e.id !== id));
    setPhase("ready");
  };
  const add = (list: FileList | null, directly = false) => {
    if (!list?.length || busy.current) return;
    setManual(true); setPhase("ready");
    const next = Array.from(list).map(source => ({ id: seq.current++, file: { name: source.name, size: fileSize(source.size), source } }));
    update([...entries, ...next]);
    if (directly) setStaged(s => [...s, ...next.map(e => e.id)]);
  };
  const flush = (fromAuto = false) => {
    if (busy.current || !inBowl.length) return;
    if (!fromAuto) setManual(true);
    const batch = [...inBowl];
    const left = entries.filter(e => !staged.includes(e.id));
    const time = Math.max(400, Math.min(8000, Number.isFinite(duration) ? duration : 1700));
    setFlushMs(time);
    busy.current = true; setPhase("flushing");
    operation.current = setTimeout(() => {
      operation.current = null; busy.current = false;
      update(left); setDeleted(batch); setStaged([]); setPhase("done");
      if (!fromAuto) {
        focusUndo.current = true;
        onFlush?.(batch.map(e => e.file));
      }
    }, calm() ? 0 : time);
  };
  const undo = (fromAuto = false) => {
    if (!deleted.length || busy.current) return;
    if (!fromAuto) setManual(true);
    update([...entries, ...deleted].sort((a, b) => a.id - b.id));
    setDeleted([]); setPhase("ready");
    if (!fromAuto) onUndo?.(deleted.map(e => e.file));
    if (!fromAuto) chooser.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (phase === "done" && focusUndo.current) {
      focusUndo.current = false;
      undoButton.current?.focus({ preventScroll: true });
    }
  }, [phase]);
  useEffect(() => {
    if (!autoplay || calm() || isBusy) return;
    const timer = setTimeout(() => {
      if (phase === "done" && deleted.length) undo(true);
      else if (queued.length && staged.length < 2) stage(queued[0].id);
      else if (inBowl.length) flush(true);
    }, phase === "done" ? 2300 : staged.length >= 2 ? 1000 : 850);
    return () => clearTimeout(timer);
  }, [autoplay, phase, staged.length, entries.length, deleted.length]);

  const point = (x: number, y: number) => {
    const box = root.current?.getBoundingClientRect(), rim = bowl.current?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0, aimed: false };
    const px = (x - box.left) / box.width * (root.current?.offsetWidth || box.width);
    const py = (y - box.top) / box.height * (root.current?.offsetHeight || box.height);
    return { x: px, y: py, aimed: !!rim && x >= rim.left && x <= rim.right && y >= rim.top && y <= rim.bottom };
  };
  const down = (e: PointerEvent<HTMLButtonElement>, id: number) => {
    if (e.button !== 0 || busy.current) return;
    setManual(true); suppressClick.current = false;
    if (staged.includes(id)) return;
    pointer.current = { id: e.pointerId, file: id, x: e.clientX, y: e.clientY, moved: false };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* Synthetic demo pointers do not capture. */ }
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const start = pointer.current;
    if (!start || start.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) start.moved = true;
    if (start.moved) setDragged({ id: start.file, ...point(e.clientX, e.clientY) });
  };
  const release = (e: PointerEvent<HTMLButtonElement>, cancelled = false) => {
    const start = pointer.current;
    if (!start || start.id !== e.pointerId) return;
    pointer.current = null; setDragged(null);
    if (start.moved || cancelled) suppressClick.current = true;
    if (!cancelled && start.moved && point(e.clientX, e.clientY).aimed) stage(start.file);
  };
  const drop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault(); setExternal(false);
    if (!busy.current) add(e.dataTransfer.files, true);
  };

  const status = phase === "flushing" ? "Flushing files…" : phase === "done" ? `${numberWord(deleted.length)} removed` : inBowl.length ? `${numberWord(inBowl.length)} in bowl` : "Ready to delete";
  const detail = phase === "flushing" ? "Swirling them away" : phase === "done" ? "Undo to restore the files" : inBowl.length ? "Press Flush to remove" : "Drag or tap files to add";

  return (
    <section className="td-delete" aria-label="File flush" ref={root} data-phase={phase} data-aimed={(dragged?.aimed || external) || undefined} style={{ "--td-duration": `${flushMs}ms` } as CSSProperties}>
      <div className="td-heading">
        <div><b>Delete files</b><small>{inBowl.length} selected of {entries.length}</small></div>
        <button type="button" ref={chooser} className="td-choose" onClick={() => { setManual(true); picker.current?.click(); }} disabled={isBusy}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add files</button>
        <input ref={picker} type="file" multiple hidden aria-label="Add local files for the demonstration" onChange={e => { add(e.target.files); e.target.value = ""; }} />
      </div>
      <ul className="td-queue" aria-label="Files to delete">
        {entries.map(({ id, file }) => {
          const selected = staged.includes(id);
          return <li key={id} data-staged={selected || undefined}>
            <button className="td-file-stage" type="button" aria-pressed={selected} aria-label={selected ? `Remove ${file.name} from bowl` : `Put ${file.name} in bowl`} disabled={isBusy}
              onPointerDown={e => down(e, id)} onPointerMove={move} onPointerUp={e => release(e)} onPointerCancel={e => release(e, true)}
              onLostPointerCapture={e => release(e, true)} onClick={e => { if (!suppressClick.current || e.detail === 0) toggle(id); suppressClick.current = false; }}>
              <span className="td-file-icon"><FileGlyph/></span>
              <span className="td-file-label"><b title={file.name}>{file.name}</b>{file.size && <small>{file.size}</small>}</span>
              <span className="td-file-action">{selected ? <><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg> In bowl</> : "Add"}</span>
            </button>
            <button type="button" className="td-remove" aria-label={`Remove ${file.name} from the queue`} disabled={isBusy} onClick={() => remove(id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg></button>
          </li>;
        })}
        {deleted.map(({id, file}) => <li key={id} data-deleted="true">
          <div className="td-deleted-stage">
            <span className="td-file-icon"><FileGlyph/></span>
            <span className="td-file-label"><b title={file.name}>{file.name}</b>{file.size && <small>{file.size}</small>}</span>
            <span className="td-file-action">Removed</span>
          </div>
        </li>)}
        {!entries.length && !deleted.length && <li className="td-empty">No files left in the queue.</li>}
      </ul>
      <div className="td-scene" onDragOver={e => { if (!isBusy) { e.preventDefault(); setExternal(true); } }} onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setExternal(false); }} onDrop={drop}>
        <span className="td-scene-label" aria-hidden="true"><span/> {phase === "flushing" ? "FLUSHING" : "DROP ZONE"}</span>
        <svg className="td-floor-grout" viewBox="0 0 330 260" preserveAspectRatio="none" aria-hidden="true"><path d="M0 208H330M0 246H330M91 188L33 260M239 188L297 260M165 188V260" fill="none" stroke="#678f86" strokeOpacity=".29" strokeWidth=".65"/></svg>
        <svg className="td-toilet" viewBox="0 0 330 260" aria-hidden="true">
          <defs>
            <clipPath id={`${uid}-waterClip`}><ellipse cx="165" cy="150" rx="41" ry="13"/></clipPath>
            <radialGradient id={`${uid}-cast`}><stop stopColor="#214e48" stopOpacity=".33"/><stop offset=".65" stopColor="#214e48" stopOpacity=".19"/><stop offset="1" stopColor="#214e48" stopOpacity="0"/></radialGradient>
            <radialGradient id={`${uid}-contact`}><stop stopColor="#183b36" stopOpacity=".76"/><stop offset=".7" stopColor="#183b36" stopOpacity=".48"/><stop offset="1" stopColor="#183b36" stopOpacity="0"/></radialGradient>
          </defs>
          <ellipse cx="175" cy="225" rx="66" ry="12" fill={url("cast")}/>
          <ellipse cx="165" cy="229" rx="45" ry="5.2" fill={url("contact")}/>
          <image href="data:image/webp;base64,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" x="83" y="4" width="164" height="231" preserveAspectRatio="xMidYMid meet" className="td-art"/>
          <g clipPath={url("waterClip")}>
            <ellipse className="td-drain" cx="165" cy="153" rx="12" ry="5" fill="#126791" opacity=".18"/>
            <g transform="translate(165 150)">
              {visualFiles.map((entry, i) => {
                const positions = visualFiles.length === 1 ? [[0, 0, -16]] : [[-15, -3, -23], [15, 0, 19], [-7, 5, 12], [8, -5, -12]];
                const [x,y,angle] = positions[i];
                return <g key={entry.id} className="td-paper" style={{ "--td-x": `${x}px`, "--td-y": `${y}px`, "--td-angle": `${angle}deg`, "--td-order": i } as CSSProperties}>
                  <ellipse rx="19" ry="24" fill="none" stroke="#a8edf2" strokeWidth="1" opacity=".5"/>
                  <path d="M-13-17H5L13-9V17H-13Z" transform="translate(0 1.1)" fill="#126d89" opacity=".40"/>
                  <path d="M-13-17H5L13-9V17H-13Z" fill="#d4eef0" stroke="#8cbdc5" strokeWidth=".65" strokeLinejoin="round"/>
                  <path d="M5-17V-9H13" fill="#a9d4db" stroke="#82b3c0" strokeWidth=".75"/>
                  <path d="M-8-4H7M-8 1H7M-8 6H3" stroke="#457b89" strokeWidth="1.4" strokeLinecap="round"/>
                  <path d="M-11 15H11" stroke="#abe5eb" strokeWidth="1.8" opacity=".82" strokeLinecap="round"/>
                </g>;
              })}
            </g>
            <g transform="translate(165 150) scale(.72 .34)">
              <g className="td-swirl" fill="none" strokeLinecap="round">
                <path d="M-58 -3C-58 -36 -31 -57 9 -55C42 -53 62 -26 52 3C41 34 8 36 -9 20C-20 10 -10 -7 9 -10" stroke="#f7ffff" strokeWidth="5" opacity=".98"/>
                <path d="M59 8C54 42 28 61 -12 53C-44 47 -62 19 -49 -10C-39 -31 -9 -32 6 -15C20 0 8 19 -6 18" stroke="#e4fbfe" strokeWidth="5" opacity=".8"/>
                <path d="M-35 -40Q0 -64 35 -40M-30 47Q1 61 35 44" stroke="#79c6de" strokeWidth="4"/>
              </g>
            </g>
          </g>
        </svg>
        <button className="td-handle" aria-label="Flush selected files" type="button" disabled={isBusy || !inBowl.length} onClick={() => flush()}><span/></button>
        <button className="td-drop-zone" type="button" ref={bowl} disabled={isBusy || !queued.length} aria-label={queued.length ? `Put next file in bowl: ${queued[0].file.name}` : "No files left to add"} onClick={() => { setManual(true); if (queued.length) stage(queued[0].id); }}>
          {!inBowl.length && phase === "ready" && <span>Drop files here</span>}
        </button>
      </div>
      {dragged && <span className="td-drag-preview" style={{ left: dragged.x, top: dragged.y }} aria-hidden="true"><FileGlyph/></span>}
      <div className="td-foot">
        <div className="td-status" role="status" aria-live="polite"><b>{status}</b><span>{detail}</span></div>
        <div className="td-actions">
          {!!deleted.length && !isBusy && <button className="td-undo" ref={undoButton} type="button" onClick={() => undo()}>Undo</button>}
          <button className="td-flush" type="button" disabled={!inBowl.length || isBusy} onClick={() => flush()}>
            {phase === "flushing" ? "Flushing…" : "Flush"}
          </button>
        </div>
      </div>
    </section>
  );
}
