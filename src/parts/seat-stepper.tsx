import { useState, type CSSProperties } from "react";
import "./seat-stepper.css";

type Props = {
  /** Price per seat. */
  price: number;
  min?: number;
  max?: number;
  start?: number;
  format?: (total: number) => string;
  onChange?: (seats: number) => void;
  /** Faces to show before the rest becomes a number. */
  faces?: number;
  /** 1 lands softly, 3 overshoots a lot. */
  bounce?: number;
};

const colors = ["#a9d4ff", "#ffc53d", "#9be8c4", "#ffb8e0", "#c9bcff", "#ff7a59"];

export function SeatStepper({ price, min = 1, max = 50, start = 3, format = (n) => `$${n}`, onChange, faces = 6, bounce = 1.8 }: Props) {
  const [[seats, up], set] = useState<[number, boolean]>([start, true]);
  const go = (to: number) => {
    const next = Math.max(min, Math.min(max, to));
    if (next === seats) return;
    set([next, next > seats]);
    onChange?.(next);
  };
  const rest = seats - faces;

  return (
    <div className="seats" data-up={up || undefined} style={{ "--seats-ease": `cubic-bezier(0.3, ${bounce}, 0.4, 1)` } as CSSProperties}>
      <div className="seats-row" aria-hidden="true">
        {Array.from({ length: faces }, (_, i) => (
          <i key={i} data-on={i < seats || undefined} style={{ background: colors[i % colors.length] }}><svg viewBox="0 0 24 24"><circle cx="12" cy="9.2" r="3.7" /><path d="M4.5 21c.6-4.4 3.6-6.6 7.5-6.6s6.9 2.2 7.5 6.6z" /></svg></i>
        ))}
        <b data-on={rest > 0 || undefined}><span key={rest}>+{Math.max(1, rest)}</span></b>
      </div>
      <div className="seats-step">
        <button type="button" aria-label="One seat less" disabled={seats <= min} onClick={() => go(seats - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg></button>
        <label><input type="text" inputMode="numeric" aria-label="Seats" value={seats} onChange={(e) => go(parseInt(e.target.value.replace(/\D/g, ""), 10) || min)} onKeyDown={(e) => { const by = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (by) { e.preventDefault(); go(seats + by); } }} />{seats === 1 ? "seat" : "seats"}</label>
        <button type="button" aria-label="One seat more" disabled={seats >= max} onClick={() => go(seats + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12" /></svg></button>
      </div>
      <p><span>{format(price)} per seat</span><b role="status"><span key={seats}>{format(price * seats)}</span></b></p>
    </div>
  );
}
