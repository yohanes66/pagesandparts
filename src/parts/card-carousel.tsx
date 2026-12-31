import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./card-carousel.css";

type Props = {
  /** Use five or more so both sides stay full. */
  items: { photo: string; label: string }[];
  /** Distance between cards, in percent of a card. */
  spread?: number;
  /** How far the side cards turn away, in degrees. */
  angle?: number;
  onChange?: (index: number) => void;
};

export function CardCarousel({ items, spread = 72, angle = 34, onChange }: Props) {
  const n = items.length;
  // Not wrapped, so it can keep counting in either direction. Whole numbers are resting places.
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const contact = useRef<number | null>(null);
  const from = useRef({ x: 0, at: 0, width: 1, moved: false });
  const current = ((Math.round(at) % n) + n) % n;

  const go = (to: number) => {
    setAt(to);
    onChange?.(((to % n) + n) % n);
  };
  const down = (e: PointerEvent<HTMLElement>) => {
    if (e.button || (e.isTrusted && !e.isPrimary)) return;
    contact.current = e.pointerId;
    const card = e.currentTarget.firstElementChild as HTMLElement;
    from.current = { x: e.clientX, at, width: card.offsetWidth * (spread / 100), moved: false };
    setHeld(true);
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    if (!held || contact.current !== e.pointerId) return;
    const f = from.current;
    if (!f.moved && Math.abs(e.clientX - f.x) < 4) return;
    if (!f.moved) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* The native touch may already be implicitly captured. */ } }
    f.moved = true;
    setAt(f.at - (e.clientX - f.x) / f.width);
  };
  const up = (e: PointerEvent) => {
    if (contact.current !== e.pointerId) return;
    contact.current = null;
    if (!held) return;
    setHeld(false);
    // A short drag still moves one card.
    const by = at - from.current.at;
    if (from.current.moved) go(Math.abs(by) > 0.18 && Math.abs(by) < 0.5 ? from.current.at + Math.sign(by) : Math.round(at));
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    go(Math.round(at) + step);
  };

  return (
    <div className="carousel" role="group" aria-roledescription="carousel" aria-label="Photos" tabIndex={0} onKeyDown={key}>
      <div className="carousel-stage" data-held={held || undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={e => { if (e.target === e.currentTarget) up(e); }}>
        {items.map((item, i) => {
          const turns = Math.round((i - at) / n);
          const o = i - at - turns * n;
          const side = Math.max(-1, Math.min(1, o));
          return (
            <button
              type="button"
              tabIndex={-1}
              // The number of turns is in the key, so a card that wraps to the other side appears there instead of flying across.
              key={`${i}.${turns}`}
              aria-label={item.label}
              aria-hidden={i !== current}
              onClick={() => !from.current.moved && go(Math.round(at + o))}
              style={{
                transform: `translateX(${o * spread}%) translateZ(${-Math.abs(side) * 7}em) rotateY(${-side * angle}deg)`,
                opacity: Math.max(0, Math.min(1, (2 - Math.abs(o)) * 2)),
                zIndex: 10 - Math.round(Math.abs(o) * 2),
              } as CSSProperties}
            >
              <img src={item.photo} alt="" draggable={false} />
            </button>
          );
        })}
      </div>
      <p className="carousel-label" aria-live="polite" key={current}>{items[current].label}</p>
    </div>
  );
}
