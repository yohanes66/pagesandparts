import { memo, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "./photo-zine.css";

export type ZinePage = {
  image?: string;
  alt?: string;
  title?: string;
  kicker?: string;
  caption?: string;
  layout?: "cover" | "photo" | "editorial";
};
type Props = {
  /** Facing pages in reading order. Odd page counts get a blank last page. */
  pages: ZinePage[];
  duration?: number;
  /** Flex of the paper during a turn, in degrees. */
  curl?: number;
  onSpreadChange?: (spread: number) => void;
};
const strips = 36;
const blank: ZinePage = {};
const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));

const Print = memo(function Print({ page, number }: { page: ZinePage; number: number }) {
  return <div className="zine-print" data-layout={page.layout ?? "photo"}>
    {page.kicker && <span className="zine-kicker">{page.kicker}</span>}
    {page.title && <h3>{page.title}</h3>}
    {page.image && <img src={page.image} alt={page.alt ?? ""} draggable={false}/>}
    {page.caption && <p>{page.caption}</p>}
    <span className="zine-folio">{String(number + 1).padStart(2, "0")}</span>
  </div>;
});

type Turn = { direction: 1 | -1; progress: number };
export function PhotoZine({ pages, duration = 780, curl = 65, onSpreadChange }: Props) {
  const count = Math.max(1, Math.ceil(pages.length / 2));
  const [spread, setSpread] = useState(0);
  const current = Math.min(spread, count - 1);
  const [turn, setTurn] = useState<Turn | null>(null);
  const active = useRef<Turn | null>(null);
  const frame = useRef(0);
  const pointer = useRef<{ id: number; x: number; width: number; direction: 1 | -1; last: number; time: number; velocity: number } | null>(null);
  const reduced = useRef(false);
  const at = (n: number) => pages[n] ?? blank;
  const update = (t: Turn | null) => { active.current = t; setTurn(t); };
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { reduced.current = media.matches; };
    sync(); media.addEventListener("change", sync);
    return () => { media.removeEventListener("change", sync); cancelAnimationFrame(frame.current); };
  }, []);
  function finish(direction: 1 | -1, complete: boolean) {
    update(null);
    if (complete) { const next = clamp(current + direction, 0, count - 1); setSpread(next); onSpreadChange?.(next); }
  }
  function settle(direction: 1 | -1, from: number, complete: boolean) {
    cancelAnimationFrame(frame.current);
    const to = complete ? 1 : 0;
    if (reduced.current || Math.abs(from - to) < .002) { finish(direction, complete); return; }
    const start = performance.now();
    const ms = Math.max(120, clamp(Number.isFinite(duration) ? duration : 780, 180, 5000) * Math.abs(to - from));
    const tick = (now: number) => {
      const t = clamp((now - start) / ms);
      const eased = 1 - (1 - t) ** 3;
      update({ direction, progress: from + (to - from) * eased });
      if (t < 1) frame.current = requestAnimationFrame(tick);
      else finish(direction, complete);
    };
    update({ direction, progress: from });
    frame.current = requestAnimationFrame(tick);
  }
  function navigate(direction: 1 | -1) {
    if (active.current || current + direction < 0 || current + direction >= count) return;
    settle(direction, 0, true);
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (active.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const direction = e.clientX >= bounds.left + bounds.width / 2 ? 1 : -1;
    if (current + direction < 0 || current + direction >= count) return;
    pointer.current = { id: e.pointerId, x: e.clientX, width: bounds.width, direction, last: e.clientX, time: performance.now(), velocity: 0 };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    update({ direction, progress: 0 });
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const p = pointer.current; if (!p || p.id !== e.pointerId) return;
    const now = performance.now();
    p.velocity = (p.last - e.clientX) * p.direction / Math.max(1, now - p.time);
    p.last = e.clientX; p.time = now;
    const progress = clamp((p.x - e.clientX) * p.direction / (p.width * .64));
    if (!reduced.current) update({ direction: p.direction, progress });
  }
  function up(e: PointerEvent<HTMLDivElement>, cancel = false) {
    const p = pointer.current; if (!p || p.id !== e.pointerId) return;
    pointer.current = null;
    const distance = (p.x - e.clientX) * p.direction;
    const progress = active.current?.progress ?? 0;
    const tap = Math.abs(e.clientX - p.x) < 5;
    const complete = !cancel && (tap || distance > p.width * .23 || (distance > 12 && performance.now() - p.time < 90 && p.velocity > .3));
    settle(p.direction, progress, complete);
  }
  // A developable sheet: integrate tangent angles along the paper from the
  // bound spine. Each narrow strip has a front, reverse and local illumination.
  // At both endpoints it becomes a perfectly flat page (no image cross-fade).
  const turning = turn ? current + (turn.direction === -1 ? -1 : 0) : current;
  const q = turn ? (turn.direction === 1 ? turn.progress : 1 - turn.progress) : 0;
  let x = 0, z = 0;
  const bend = Math.sin(Math.PI * q) * clamp(Number.isFinite(curl) ? curl : 65, 0, 95) * Math.PI / 180;
  const leaf = Array.from({ length: strips }, (_, i) => {
    const u = (i + .5) / strips;
    const a = -Math.PI * q + bend * (u - .4);
    const angle = a * 180 / Math.PI;
    const highlight = Math.exp(-Math.pow((Math.abs(angle + 33) - 7) / 35, 2)) * Math.sin(q * Math.PI) * .40;
    const shadow = Math.sin(q * Math.PI) * (.08 + .24 * Math.abs(Math.sin(a)));
    const style = {
      "--slice-front": -i * 100 + "%",
      "--slice-back": -(strips - 1 - i) * 100 + "%",
      "--slice-light": highlight,
      "--slice-shadow": shadow,
      "--slice-count": strips,
      "--slice-index": i,
      transform: `translate3d(${x * strips * 100}%,0,${(z * 14 + .055)}em) rotateY(${angle}deg)`,
    } as CSSProperties;
    x += Math.cos(a) / strips; z -= Math.sin(a) / strips;
    return style;
  });
  const left = turn?.direction === -1 ? current - 1 : current;
  const right = turn?.direction === 1 ? current + 1 : current;
  return <div className="photo-zine" role="region" aria-label="Photo zine" onKeyDown={e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); navigate(e.key === "ArrowRight" ? 1 : -1); }
  }}>
    <div className="zine-book" tabIndex={0} aria-label="Open book. Drag either page or use left and right arrow keys." onPointerDown={down} onPointerMove={move} onPointerUp={e => up(e)} onPointerCancel={e => up(e, true)} onLostPointerCapture={e => { if (pointer.current) up(e, true); }}>
      <div className="zine-cover-edge" aria-hidden="true"/>
      <div className="zine-stack zine-stack-left" aria-hidden="true"/>
      <div className="zine-stack zine-stack-right" aria-hidden="true"/>
      <div className="zine-static zine-left"><Print page={at(left * 2)} number={left * 2}/></div>
      <div className="zine-static zine-right"><Print page={at(right * 2 + 1)} number={right * 2 + 1}/></div>
      <div className="zine-gutter" aria-hidden="true"/>
      {turn && <><div className="zine-cast-shadow" aria-hidden="true" style={{ "--lift": Math.sin(Math.PI * q), "--shadow-x": `${(1 - q) * 50}%` } as CSSProperties}/>
        <div className="zine-leaf" aria-hidden="true">
          {leaf.map((style, i) => <div className="zine-strip" style={style} key={i}>
            <div className="zine-face zine-front"><div className="zine-slice-print"><Print page={at(turning * 2 + 1)} number={turning * 2 + 1}/></div><div className="zine-paper-light"/></div>
            <div className="zine-face zine-back"><div className="zine-slice-print"><Print page={at(turning * 2 + 2)} number={turning * 2 + 2}/></div><div className="zine-paper-light"/></div>
          </div>)}
        </div></>}
    </div>
    <div className="zine-controls">
      <button type="button" className="zine-prev" aria-label="Previous spread" disabled={current === 0 || !!turn} onClick={() => navigate(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
      <div className="zine-counter" aria-live="polite"><strong>{String(current + 1).padStart(2,"0")} / {String(count).padStart(2,"0")}</strong><span>Drag to turn a page</span></div>
      <button type="button" className="zine-next" aria-label="Next spread" disabled={current === count - 1 || !!turn} onClick={() => navigate(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
    </div>
  </div>;
}
