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
        <svg className="td-toilet" viewBox="0 0 330 240" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-tank`} x1="0" x2="1" y1=".25" y2=".75"><stop stopColor="#fff"/><stop offset=".49" stopColor="#eef2f2"/><stop offset="1" stopColor="#b2c6cd"/></linearGradient>
            <linearGradient id={`${uid}-lid`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#fffeff"/><stop offset=".54" stopColor="#f3f6f6"/><stop offset="1" stopColor="#bdcbd1"/></linearGradient>
            <linearGradient id={`${uid}-china`} x1="0" x2=".95" y1=".2" y2=".8"><stop stopColor="#fff"/><stop offset=".48" stopColor="#eef2f4"/><stop offset="1" stopColor="#afc1c9"/></linearGradient>
            <linearGradient id={`${uid}-base`} x1="0" x2="1" y1=".4" y2=".7"><stop stopColor="#cddbe1"/><stop offset=".38" stopColor="#f8fafa"/><stop offset="1" stopColor="#a6bcc5"/></linearGradient>
            <radialGradient id={`${uid}-inside`} cx=".5" cy=".15" r=".82"><stop stopColor="#8caebc"/><stop offset=".52" stopColor="#c0d6da"/><stop offset="1" stopColor="#ecf6f8"/></radialGradient>
            <radialGradient id={`${uid}-water`} cx=".4" cy=".28" r=".88"><stop stopColor="#d1f3f7"/><stop offset=".68" stopColor="#97d8e3"/><stop offset="1" stopColor="#67afb8"/></radialGradient>
            <linearGradient id={`${uid}-chrome`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#d8e7eb"/><stop offset=".32" stopColor="#fff"/><stop offset=".6" stopColor="#8499a5"/><stop offset=".8" stopColor="#e2ecf1"/><stop offset="1" stopColor="#788e9a"/></linearGradient>
            <filter id={`${uid}-shadow`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
            <clipPath id={`${uid}-waterClip`}><ellipse cx="165" cy="144" rx="68" ry="31"/></clipPath>
          </defs>
          <ellipse cx="166" cy="228" rx="99" ry="11" fill="#356b754c" filter={url("shadow")}/>
          {/* Porcelain cistern, its separate moulded cap and narrow side panel. */}
          <path d="M83 25Q81 19 95 17H235Q249 18 248 27L243 92Q241 101 230 105H100Q88 102 87 92Z" fill={url("tank")} stroke="#adc1c9" strokeWidth="1.1"/>
          <path d="M87 26 81 22Q80 17 88 13L99 10H230L242 14Q252 18 250 23L246 28Z" fill={url("lid")} stroke="#c8d7dc" strokeWidth="1"/>
          <path d="M96 31 99 91M238 34 235 87" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.7" strokeLinecap="round"/>
          <rect x="221" y="38" width="17" height="11" rx="5.4" fill="#9aaeb8"/>
          <rect x="224" y="40" width="13" height="7" rx="3.5" fill={url("chrome")}/>
          <path d="M231 43h12" stroke="#eaf2f3" strokeWidth="4.5" strokeLinecap="round"/>
          {/* Upright seat lid with inset highlight, hinges and black rubber bumpers. */}
          <path d="M110 119C92 103 91 69 105 48C128 14 202 14 225 48C239 70 239 104 220 119Z" transform="translate(1.8 1.8)" fill="#9fb7bf"/>
          <path d="M110 119C92 103 91 69 105 48C128 14 202 14 225 48C239 70 239 104 220 119Z" fill={url("lid")} stroke="#bacbd1" strokeWidth="1.3"/>
          <path d="M118 108C104 93 103 68 115 52C136 25 195 25 215 52C227 69 226 95 211 108Z" fill="#f7f9f9" stroke="#fff" strokeWidth="1.7"/>
          <path d="M117 51C127 37 144 32 157 31" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round"/>
          <rect x="127" y="46" width="6" height="13" rx="2.6" fill="#cbd5d7" transform="rotate(24 130 53)"/>
          <rect x="197" y="46" width="6" height="13" rx="2.6" fill="#cbd5d7" transform="rotate(-24 200 53)"/>
          <path d="M113 115h21m62 0h21" stroke="#a2b4bb" strokeWidth="7" strokeLinecap="round"/>
          <path d="M115 113h17m66 0h17" stroke="#eff6f6" strokeWidth="3" strokeLinecap="round"/>
          {/* Foot and curved bowl exterior. A recessed shadow separates the two castings. */}
          <path d="M137 179h56Q189 195 206 216Q210 225 200 229Q164 236 130 229Q120 226 124 217Q141 196 137 179Z" fill={url("base")} stroke="#a9bdc5" strokeWidth="1.1"/>
          <path d="M137 218Q159 225 183 221" fill="none" stroke="#f5fafa" strokeWidth="2" strokeLinecap="round"/>
          <path d="M67 139Q69 171 108 190Q131 206 165 205Q206 205 232 185Q260 166 263 139Z" fill={url("china")} stroke="#bccdd2" strokeWidth="1.2"/>
          <path d="M76 155Q100 190 154 195" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" opacity=".84"/>
          <path d="M172 205Q212 204 234 185" fill="none" stroke="#9eb8c1" strokeOpacity=".52" strokeWidth="2" strokeLinecap="round"/>
          {/* Open bowl seat with shaped inner porcelain, visible water below. */}
          <ellipse cx="165" cy="138" rx="101" ry="49" fill="#bbd0d6" stroke="#a5bbc4" strokeWidth="1.1"/>
          <ellipse cx="165" cy="134" rx="101" ry="48" fill={url("lid")} stroke="#d4e1e4" strokeWidth="1.1"/>
          <ellipse className="td-inner" cx="165" cy="135" rx="81" ry="38.8" fill={url("inside")} stroke="#b2c8ce" strokeWidth="1.2"/>
          <path d="M85 132C89 110 123 99 165 99S240 111 245 132" fill="none" stroke="#728e98" strokeOpacity=".26" strokeWidth="2"/>
          <ellipse cx="165" cy="144" rx="68" ry="31" fill={url("water")}/>
          <g clipPath={url("waterClip")}>
            <g className="td-ripples" fill="none" strokeLinecap="round" stroke="#f1ffff">
              <path d="M111 146c11-13 53-17 87-10" strokeWidth="1.8" opacity=".75"/>
              <path d="M124 158c24 6 62 7 86-3" strokeWidth="1.5" opacity=".56"/>
              <path d="M142 134q17-5 35-2" strokeWidth="2" opacity=".86"/>
            </g>
            <ellipse className="td-drain" cx="165" cy="149" rx="17" ry="7.3" fill="#3e8492" opacity=".24"/>
            {/* Rotate the circular current inside a fixed elliptical projection so it stays horizontal. */}
            <g transform="translate(165 144) scale(1 .45)">
              <g className="td-swirl" fill="none" strokeLinecap="round">
                <path d="M-58 -3C-58 -36 -31 -57 9 -55C42 -53 62 -26 52 3C41 34 8 36 -9 20C-20 10 -10 -7 9 -10" stroke="#f7ffff" strokeWidth="5" opacity=".98"/>
                <path d="M59 8C54 42 28 61 -12 53C-44 47 -62 19 -49 -10C-39 -31 -9 -32 6 -15C20 0 8 19 -6 18" stroke="#e4fbfe" strokeWidth="5" opacity=".8"/>
                <path d="M-35 -40Q0 -64 35 -40M-30 47Q1 61 35 44" stroke="#79c6de" strokeWidth="4"/>
                <circle cx="-26" cy="-35" r="3.3" fill="#fff" stroke="none"/><circle cx="47" cy="16" r="2.7" fill="#fff" stroke="none"/><circle cx="-35" cy="11" r="2.4" fill="#fff" stroke="none"/>
              </g>
            </g>
          </g>
          <path d="M72 132Q79 107 116 99M209 99Q248 111 258 132" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".85"/>
          <path d="M74 146Q105 180 167 179Q230 177 256 146" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round"/>
          <path d="M78 151Q110 184 165 184Q220 183 252 152" fill="none" stroke="#b8cbd1" strokeWidth="1.1" strokeLinecap="round"/>
        </svg>
        <button className="td-handle" aria-label="Flush selected files" type="button" disabled={isBusy || !inBowl.length} onClick={() => flush()}><span/></button>
        <div className="td-bowl-files" aria-hidden="true">
          {visualFiles.map((entry, i) => {
            const positions = [[-1.65, -.28, -18], [1.4, -.16, 16], [-.45, .5, -4], [.7, .36, 12]];
            const [x, y, angle] = positions[i];
            return <span key={entry.id} className="td-bowl-file" style={{ "--td-x": `${x}em`, "--td-y": `${y}em`, "--td-angle": `${angle}deg`, "--td-order": i } as CSSProperties}><FileGlyph/></span>;
          })}
          {inBowl.length > 4 && !isBusy && <span className="td-more">+{inBowl.length - 4}</span>}
        </div>
        <button className="td-drop-zone" type="button" ref={bowl} disabled={isBusy || !queued.length} aria-label={queued.length ? `Put next file in bowl: ${queued[0].file.name}` : "No files left to add"} onClick={() => { setManual(true); if (queued.length) stage(queued[0].id); }}>
          {!inBowl.length && phase === "ready" && <span>Drop files here</span>}{inBowl.length > 0 && !isBusy && <span className="td-bowl-count">{numberWord(inBowl.length)}</span>}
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
