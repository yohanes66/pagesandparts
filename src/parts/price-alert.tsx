import { useRef, useState, type PointerEvent, type CSSProperties } from "react";
import "./price-alert.css";

type Props = {
  label: string;
  /** Oldest first, the last one is the price now. */
  prices: number[];
  format?: (price: number) => string;
  onSet?: (price: number) => void;
  /** The line snaps to multiples of this. */
  snap?: number;
  /** How far the bell swings, in degrees. */
  swing?: number;
};

export function PriceAlert({ label, prices, format = String, onSet, snap = 5, swing = 22 }: Props) {
  const now = prices[prices.length - 1];
  const spread = Math.max(...prices) - Math.min(...prices) || 1;
  const low = Math.min(...prices) - spread * 0.35, high = Math.max(...prices) + spread * 0.35;
  const [price, setPrice] = useState(Math.round((now + spread * 0.4) / snap) * snap);
  const [held, setHeld] = useState(false);
  const [rings, setRings] = useState(0);
  const contact = useRef<number | null>(null);
  const from = useRef({ y: 0, price: 0, tall: 1 });

  const y = (v: number) => ((high - v) / (high - low)) * 100;
  const line = prices.map((p, i) => `${i ? "L" : "M"}${(i / (prices.length - 1)) * 100} ${y(p)}`).join("");
  const set = (v: number) => {
    // Stays inside the chart, also when the snap is large.
    const next = Math.max(Math.ceil(low / snap), Math.min(Math.floor(high / snap), Math.round(v / snap))) * snap;
    setPrice(next);
    return next;
  };
  const ring = (v: number) => { setRings((n) => n + 1); onSet?.(v); };
  const drop = (e: PointerEvent) => { if (contact.current !== e.pointerId) return; contact.current = null; if (held) { setHeld(false); ring(price); } };
  const cancel = (e: PointerEvent) => { if (contact.current === e.pointerId) { contact.current = null; setHeld(false); } };
  const away = (price / now - 1) * 100;
  const text = price === now ? "At the price now" : price > now ? "When it rises to" : "When it falls to";

  return (
    <div className="alert" data-below={price < now || undefined} data-held={held || undefined} style={{ "--y": `${y(price)}%`, "--now": `${y(now)}%`, "--swing": `${swing}deg` } as CSSProperties}>
      <div className="alert-head">
        <span><span key={text} className="alert-when">{text}</span><b>{format(price)}</b></span>
        <span className="alert-away">{away < 0 ? "−" : "+"}{Math.abs(away).toFixed(1)}%</span>
      </div>
      <div className="alert-plot">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={line} /></svg>
        <span className="alert-zone" />
        <span className="alert-now"><span>{label} {format(now)}</span></span>
        <div
          className="alert-line"
          role="slider"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label={`${label}, alert price`}
          aria-valuemin={Math.ceil(low)}
          aria-valuemax={Math.floor(high)}
          aria-valuenow={price}
          aria-valuetext={`${text} ${format(price)}`}
          onPointerDown={(e) => {
            if (e.button || (e.isTrusted && !e.isPrimary)) return;
            contact.current = e.pointerId;
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* The native touch may already be implicitly captured. */ }
            from.current = { y: e.clientY, price, tall: e.currentTarget.parentElement!.clientHeight };
            setHeld(true);
          }}
          onPointerMove={(e) => held && contact.current === e.pointerId && set(from.current.price - ((e.clientY - from.current.y) / from.current.tall) * (high - low))}
          onPointerUp={drop}
          onPointerCancel={cancel}
          onLostPointerCapture={e => { if (e.target === e.currentTarget) cancel(e); }}
          onKeyDown={(e) => {
            const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
            if (!by) return;
            e.preventDefault();
            ring(set(price + by * snap));
          }}
        >
          <i><svg key={rings} data-ring={rings > 0 || undefined} viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 004 0" /></svg></i>
        </div>
      </div>
    </div>
  );
}
