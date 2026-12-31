import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./date-range.css";

type Range = [from: Date, to: Date];
type Props = {
  /** Any day in the month to open with. Days are read and returned in UTC. */
  month: Date;
  value?: Range;
  onChange?: (range: Range) => void;
  locale?: string;
  /** How long the coloured bar takes to follow, in ms. */
  duration?: number;
  /** 0 to 1.2: from square to fully round ends, in em. */
  round?: number;
};

const DAY = 864e5;
const num = (d: Date) => Math.floor(d.getTime() / DAY);

export function DateRange({ month, value, onChange, locale = "en-GB", duration = 260, round = 1.2 }: Props) {
  const [first, setFirst] = useState(() => Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), 1));
  const [range, setRange] = useState<[number, number] | null>(value ? [num(value[0]), num(value[1])] : null);
  // The day that stays put while the other end is being chosen.
  const [anchor, setAnchor] = useState<number | null>(null);
  const [focus, setFocus] = useState(1);
  const pressed = useRef<{ day: number; moved: boolean; id: number } | null>(null);
  const handledClick = useRef(false);
  const grid = useRef<HTMLDivElement>(null);

  const date = new Date(first);
  const start = first / DAY;
  const length = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  const lead = (date.getUTCDay() + 6) % 7; // Weeks start on Monday.
  const text = (options: Intl.DateTimeFormatOptions, day: number) => new Date(day * DAY).toLocaleDateString(locale, { ...options, timeZone: "UTC" });

  const pick = (a: number, b: number) => {
    const next: [number, number] = a < b ? [a, b] : [b, a];
    setRange(next);
    return next;
  };
  const done = (next: [number, number]) => { setAnchor(null); onChange?.([new Date(next[0] * DAY), new Date(next[1] * DAY)]); };
  const tap = (day: number) => {
    setFocus(day - start + 1);
    if (anchor === null) { setAnchor(day); pick(day, day); } else done(pick(anchor, day));
  };
  const under = (e: PointerEvent) => {
    const box = grid.current!.getBoundingClientRect();
    const col = Math.floor(((e.clientX - box.left) / box.width) * 7), row = Math.floor(((e.clientY - box.top) / box.height) * 6);
    return start + Math.max(0, Math.min(length - 1, row * 7 + Math.max(0, Math.min(6, col)) - lead));
  };
  const drop = (e: PointerEvent, leaving = false) => {
    const from = pressed.current;
    if (!from || from.id !== e.pointerId) return;
    pressed.current = null;
    if (from.moved) {
      done(pick(from.day, under(e)));
      handledClick.current = true;
    } else if (!leaving && e.pointerType === "touch") {
      // A compatibility click is sometimes omitted after a cancelled touch
      // on WebKit. A real touch release is sufficient to select this day.
      tap(from.day);
      handledClick.current = true;
    }
  };
  const turn = (by: number) => { setFirst(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + by, 1)); setFocus(1); };
  const key = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = Math.max(1, Math.min(length, focus + by));
    setFocus(to);
    grid.current!.querySelectorAll<HTMLElement>("button")[to - 1].focus();
  };
  const days = range && range[1] - range[0] + 1;

  return (
    <div className="dates" style={{ "--dates-ms": `${duration}ms`, "--round": `${round}em` } as CSSProperties}>
      <div className="dates-head">
        <button type="button" aria-label="Previous month" onClick={() => turn(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6" /></svg></button>
        <b key={first} aria-live="polite">{text({ month: "long", year: "numeric" }, start)}</b>
        <button type="button" aria-label="Next month" onClick={() => turn(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6" /></svg></button>
      </div>
      <div className="dates-names" aria-hidden="true">{["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d}>{d}</span>)}</div>
      <div
        className="dates-days"
        ref={grid}
        role="group"
        aria-label="Days"
        onKeyDown={key}
        onPointerDown={(e) => {
          if (e.button || (e.isTrusted && !e.isPrimary) || !(e.target as Element).closest("button")) return;
          handledClick.current = false;
          pressed.current = { day: under(e), moved: false, id: e.pointerId };
        }}
        onPointerMove={(e) => {
          const from = pressed.current, day = under(e);
          if (from?.id === e.pointerId) {
            if (day !== from.day) from.moved = true;
            if (from.moved) pick(from.day, day);
          } else if (anchor !== null && e.pointerType === "mouse") pick(anchor, day);
        }}
        onPointerUp={e => drop(e)}
        onPointerLeave={e => { if (e.pointerType === "mouse") drop(e, true); }}
        onPointerCancel={e => { if (pressed.current?.id === e.pointerId) pressed.current = null; }}
        onLostPointerCapture={e => { if (pressed.current?.id === e.pointerId) pressed.current = null; }}
      >
        {/* One bar per week. Its two ends move on their own, so it stretches towards the day you reach. */}
        {Array.from({ length: 6 }, (_, week) => {
          const monday = start - lead + week * 7;
          const a = range ? Math.max(range[0], monday, start) : 0, b = range ? Math.min(range[1], monday + 6, start + length - 1) : -1;
          const on = a <= b;
          return <i key={week} data-on={on || undefined} style={{ "--week": week, "--a": on ? a - monday : range && range[0] > monday ? 7 : 0, "--b": on ? monday + 6 - b : range && range[0] > monday ? 0 : 7 } as CSSProperties} />;
        })}
        {Array.from({ length }, (_, i) => {
          const day = start + i, end = !!range && (day === range[0] || day === range[1]);
          return (
            <button
              type="button"
              key={day}
              tabIndex={focus === i + 1 ? 0 : -1}
              aria-pressed={!!range && day >= range[0] && day <= range[1]}
              aria-label={text({ weekday: "long", day: "numeric", month: "long" }, day)}
              data-end={end || undefined}
              style={i ? undefined : { gridColumnStart: lead + 1 }}
              onClick={e => {
                // Pointer-up handled touch selection (or a drag); the
                // subsequent native click must not select the day twice.
                if (!handledClick.current || e.detail === 0) tap(day);
                handledClick.current = false;
              }}
            >{i + 1}</button>
          );
        })}
      </div>
      <p>{range ? <><b>{text({ day: "numeric", month: "short" }, range[0])}{range[1] > range[0] && ` – ${text({ day: "numeric", month: "short" }, range[1])}`}</b><span>{days} {days === 1 ? "day" : "days"}</span></> : <span>Pick a day, or drag across a few</span>}</p>
    </div>
  );
}
