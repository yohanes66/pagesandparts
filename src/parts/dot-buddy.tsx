import { useEffect, useRef, type CSSProperties } from "react";
import "./dot-buddy.css";

type Mood = "idle" | "listening" | "thinking" | "happy" | "sleeping";
type Props = {
  mood?: Mood;
  /** What a screen reader calls it. */
  name?: string;
  onPoke?: () => void;
  /** How far the eyes can look to the side, in em. */
  look?: number;
  /** How soft the body is when you press it. */
  squish?: number;
};

export function DotBuddy({ mood = "idle", name = "Dot", onPoke, look = 0.9, squish = 0.25 }: Props) {
  const root = useRef<HTMLButtonElement>(null);

  // The eyes follow the pointer anywhere on the page. Written straight to the style, so React has nothing to do.
  useEffect(() => {
    const follow = (e: PointerEvent) => {
      const el = root.current!, box = el.getBoundingClientRect();
      const x = (e.clientX - box.x - box.width / 2) / box.width, y = (e.clientY - box.y - box.height / 2) / box.height;
      // Close by it looks a little, far away as far as it can.
      const far = Math.hypot(x, y), pull = far / (far + 0.6) / (far || 1);
      el.style.setProperty("--x", String(x * pull));
      el.style.setProperty("--y", String(y * pull));
    };
    addEventListener("pointermove", follow);
    return () => removeEventListener("pointermove", follow);
  }, []);

  return (
    <button type="button" ref={root} className="buddy" data-mood={mood} aria-label={`${name}, ${mood}`} onClick={onPoke} style={{ "--look": `${look}em`, "--squish": squish } as CSSProperties}>
      <span className="buddy-body">
        <span className="buddy-face"><i /><i /></span>
      </span>
      {mood === "sleeping" && <span className="buddy-snore" aria-hidden="true"><b>z</b><b>z</b><b>z</b></span>}
    </button>
  );
}
