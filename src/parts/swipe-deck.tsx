import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "./swipe-deck.css";

type Card = { photo: string; title: string; text: string };
type Props = {
  cards: Card[];
  /** How far to drag before the card leaves, in px. A quick flick needs less. */
  threshold?: number;
  /** Rotation at the threshold, in degrees. */
  tilt?: number;
  onSwipe?: (card: Card, liked: boolean) => void;
};

export function SwipeDeck({ cards, threshold = 90, tilt = 9, onSwipe }: Props) {
  const [top, setTop] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const [out, setOut] = useState<1 | -1 | null>(null);
  const from = useRef({ x: 0, last: 0, at: 0, speed: 0 });

  const leave = (side: 1 | -1) => {
    if (out) return;
    setOut(side);
    onSwipe?.(cards[top % cards.length], side === 1);
  };
  const next = () => {
    setTop(top + 1);
    setOut(null);
    setDrag(null);
  };
  const down = (e: PointerEvent<HTMLElement>) => {
    if (out || e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    from.current = { x: e.clientX, last: e.clientX, at: e.timeStamp, speed: 0 };
    setDrag(0);
  };
  const move = (e: PointerEvent) => {
    if (drag === null || out) return;
    const f = from.current;
    f.speed = (e.clientX - f.last) / Math.max(1, e.timeStamp - f.at);
    f.last = e.clientX;
    f.at = e.timeStamp;
    setDrag(e.clientX - f.x);
  };
  const up = () => {
    if (drag === null || out) return;
    const push = drag + from.current.speed * 160;
    if (Math.abs(push) > threshold) leave(push > 0 ? 1 : -1);
    else setDrag(null);
  };

  const pull = (drag ?? 0) / threshold;
  return (
    <div className="deck">
      <div className="deck-stack">
        {[2, 1, 0].map((depth) => {
          const card = cards[(top + depth) % cards.length];
          const first = depth === 0;
          const x = out ? `${out * 150}%` : `${drag ?? 0}px`;
          return (
            <article
              key={top + depth}
              className="deck-card"
              data-held={(first && drag !== null && !out) || undefined}
              aria-hidden={!first}
              // The cards behind move up while the top one leaves.
              style={{ "--depth": out ? depth - 1 : depth, transform: first ? `translateX(${x}) rotate(${(out ? out * 1.8 : pull) * tilt}deg)` : undefined } as CSSProperties}
              {...(first && { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: () => setDrag(null) })}
              onTransitionEnd={(e) => first && out && e.propertyName === "transform" && e.target === e.currentTarget && next()}
            >
              <img src={card.photo} alt="" draggable={false} />
              <div className="deck-text"><b>{card.title}</b>{card.text}</div>
              {first && <span className="deck-stamp" style={{ opacity: out === 1 ? 1 : pull }}>Keep</span>}
              {first && <span className="deck-stamp deck-stamp-no" style={{ opacity: out === -1 ? 1 : -pull }}>Skip</span>}
            </article>
          );
        })}
      </div>
      <div className="deck-actions">
        <button type="button" aria-label="Skip" onClick={() => leave(-1)}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        <button type="button" aria-label="Keep" onClick={() => leave(1)}><svg viewBox="0 0 24 24"><path d="M12 20S4 15 4 9.3A4.3 4.3 0 0112 7a4.3 4.3 0 018 2.3C20 15 12 20 12 20z" /></svg></button>
      </div>
    </div>
  );
}
