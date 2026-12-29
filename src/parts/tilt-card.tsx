import { useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import "./tilt-card.css";

type Props = {
  front: ReactNode;
  back: ReactNode;
  /** Largest tilt in degrees. */
  tilt?: number;
  /** Strength of the light, 0 to 1. */
  shine?: number;
  /** Strength of the rainbow foil that slides as the card leans, 0 to 1. */
  foil?: number;
};

export function TiltCard({ front, back, tilt = 16, shine = 0.55, foil = 0.6 }: Props) {
  const [flipped, setFlipped] = useState(false);
  // Pointer position on the card, -1 to 1 from the middle. Null while the pointer is away.
  const [at, setAt] = useState<[number, number] | null>(null);
  const [x, y] = at ?? [0, 0];

  const move = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setAt([((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1]);
  };

  return (
    <button
      type="button"
      className="tilt"
      aria-pressed={flipped}
      aria-label="Turn the card over"
      data-live={at !== null || undefined}
      onPointerMove={move}
      onPointerLeave={() => setAt(null)}
      onClick={() => setFlipped(!flipped)}
      style={{ "--x": x, "--y": y, "--tilt": `${tilt}deg`, "--shine": shine, "--foil": foil } as CSSProperties}
    >
      <span className="tilt-lean">
        <span className="tilt-flip">
          <span className="tilt-face" aria-hidden={flipped}>{front}</span>
          <span className="tilt-face tilt-back" aria-hidden={!flipped}>{back}</span>
        </span>
      </span>
    </button>
  );
}
