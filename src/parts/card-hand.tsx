import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "./card-hand.css";

type Card = { id: string; name: string; cost: number; text: string; image: string; color: string };
type Props = {
  cards: Card[];
  onPlay?: (id: string) => void;
  /** Angle between two cards, in degrees. */
  fan?: number;
  /** How far the chosen card comes up, in em. */
  lift?: number;
};

export function CardHand({ cards, onPlay, fan = 8, lift = 2.6 }: Props) {
  const [played, setPlayed] = useState<string[]>([]);
  const [over, setOver] = useState<string | null>(null);
  const [held, setHeld] = useState<{ id: string; x: number; y: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const contact = useRef<number | null>(null);
  const from = useRef({ x: 0, y: 0, em: 16, moved: false });
  const hand = cards.filter((c) => !played.includes(c.id));
  const focus = hand.findIndex((c) => c.id === (held?.id ?? over));

  const play = (id: string) => { setPlayed((list) => [...list, id]); setOver(null); setHeld(null); onPlay?.(id); };
  /** The button you pressed is about to go. If it had the focus, the next one gets it. */
  const passFocus = (from: Element) => { if (document.activeElement === from) requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("button:enabled")?.focus({ preventScroll: true })); };
  const down = (e: PointerEvent<HTMLElement>, id: string) => {
    if (e.button || (e.isTrusted && !e.isPrimary)) return;
    contact.current = e.pointerId;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* The native touch may already be implicitly captured. */ }
    from.current = { x: e.clientX, y: e.clientY, em: parseFloat(getComputedStyle(e.currentTarget).fontSize), moved: false };
    setHeld({ id, x: 0, y: 0 });
  };
  const move = (e: PointerEvent) => {
    if (!held || contact.current !== e.pointerId) return;
    const x = (e.clientX - from.current.x) / from.current.em, y = (e.clientY - from.current.y) / from.current.em;
    if (Math.hypot(x, y) > 0.4) from.current.moved = true;
    setHeld({ ...held, x, y });
  };
  // Let go high enough and it is played, otherwise it goes back into the hand.
  const up = (e: PointerEvent) => { if (contact.current !== e.pointerId) return; contact.current = null; if (held && held.y < -4) play(held.id); else setHeld(null); };
  const cancel = (e: PointerEvent) => { if (contact.current === e.pointerId) { contact.current = null; from.current.moved = true; setHeld(null); setOver(null); } };

  return (
    <div className="hand" ref={root} style={{ "--lift": `${lift}em` } as CSSProperties}>
      <div className="hand-table" data-ready={(held && held.y < -4) || undefined} aria-hidden="true">{played.length ? "" : "Play a card"}</div>
      {cards.map((card) => {
        const at = hand.indexOf(card), out = at < 0, on = held?.id === card.id;
        const place = at - (hand.length - 1) / 2;
        // The neighbours make room for the one you look at, the closest ones the most.
        const push = focus < 0 || at === focus ? 0 : Math.sign(at - focus) * (1.7 / Math.abs(at - focus));
        const turn = played.indexOf(card.id);
        return (
          <button
            key={card.id}
            type="button"
            disabled={out}
            aria-label={`Play ${card.name}, costs ${card.cost}. ${card.text}`}
            data-out={out || undefined}
            data-up={(at === focus && !out) || undefined}
            data-held={(on && from.current.moved) || undefined}
            style={{
              "--turn": out ? `${(turn % 3 - 1) * 5}deg` : `${place * fan}deg`,
              "--push": `${push}em`, "--x": `${on ? held.x : 0}em`, "--y": `${on ? held.y : 0}em`,
              "--card": card.color, zIndex: out ? turn : on || at === focus ? 30 : 10 + at,
            } as CSSProperties}
            onPointerEnter={() => !held && setOver(card.id)}
            onPointerLeave={() => setOver(null)}
            onFocus={() => setOver(card.id)}
            onBlur={() => setOver(null)}
            onPointerDown={(e) => down(e, card.id)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={cancel}
            onLostPointerCapture={e => { if (e.target === e.currentTarget) cancel(e); }}
            // A click also follows a drag, and that one does not count. From the keyboard detail is 0.
            onClick={(e) => { if ((!from.current.moved || !e.detail) && !out) { passFocus(e.currentTarget); play(card.id); } from.current.moved = false; }}
          >
            <span className="hand-card"><i>{card.cost}</i><img src={card.image} alt="" draggable={false} /><b>{card.name}</b><small>{card.text}</small></span>
          </button>
        );
      })}
      {!hand.length && <button type="button" className="hand-again" onClick={(e) => { passFocus(e.currentTarget); setPlayed([]); }}>Deal again</button>}
      <span className="hand-sr" role="status">{played.length > 0 && `${cards.find((c) => c.id === played.at(-1))!.name} played, ${hand.length} left`}</span>
    </div>
  );
}
