import { useState, type CSSProperties } from "react";
import "./card-freeze.css";

type Props = {
  bank: string;
  name: string;
  digits: string;
  onChange?: (frozen: boolean) => void;
  /** How long the ice takes to cross the card, in ms. */
  duration?: number;
  /** Blur under the ice, in px. */
  blur?: number;
};

export function CardFreeze({ bank, name, digits, onChange, duration = 1100, blur = 5 }: Props) {
  const [frozen, setFrozen] = useState(false);
  return (
    <div className="freeze" data-frozen={frozen || undefined} style={{ "--freeze-ms": `${duration}ms`, "--ice": `${blur}px` } as CSSProperties}>
      <div className="freeze-card">
        <b>{bank}</b>
        <span className="freeze-digits">{digits}</span>
        <span>{name}</span>
        <span className="freeze-ice" aria-hidden="true" />
        <span className="freeze-tag" aria-hidden="true"><Flake />Frozen</span>
      </div>
      <button type="button" role="switch" aria-checked={frozen} onClick={() => { setFrozen(!frozen); onChange?.(!frozen); }}>
        <span>Freeze card<small key={String(frozen)}>{frozen ? "Payments are blocked" : "Payments go through"}</small></span>
        <i aria-hidden="true"><Flake /></i>
      </button>
    </div>
  );
}

const Flake = () => <svg viewBox="0 0 24 24"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4 11l3.3-.9L6.4 6.8M20 13l-3.3.9.9 3.3M20 11l-3.3-.9.9-3.3M4 13l3.3.9-.9 3.3" /></svg>;
