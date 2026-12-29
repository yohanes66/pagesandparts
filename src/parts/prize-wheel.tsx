import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./prize-wheel.css";

type Props = {
  prizes: { name: string; image: string; color: string }[];
  /** Decide the winner yourself, on the server for real prizes. Returns an index. */
  draw?: () => number;
  onWin?: (index: number) => void;
  /** Full turns before it stops. */
  turns?: number;
  /** In ms. */
  duration?: number;
};

export function PrizeWheel({ prizes, draw, onWin, turns = 5, duration = 4200 }: Props) {
  const disc = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLElement>(null);
  const [angle, setAngle] = useState(0);
  const [won, setWon] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const step = 360 / prizes.length;

  const spin = () => {
    if (spinning) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const index = draw ? draw() : Math.floor(Math.random() * prizes.length);
    // Stops somewhere in the slice, not always in its middle.
    const stop = -index * step + (Math.random() - 0.5) * step * 0.7;
    const full = angle + (calm ? 0 : turns * 360);
    setAngle(full + ((((stop - full) % 360) + 360) % 360));
    setWon(index);
    setSpinning(true);
  };

  useEffect(() => {
    if (!spinning) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = NaN, frame = 0;
    // The flap is knocked by every pin that really passes it, so it slows down with the wheel.
    const watch = () => {
      const pin = Math.floor(parseFloat(getComputedStyle(disc.current!).rotate) / step + 0.5);
      if (pin !== last && !Number.isNaN(last)) flap.current!.animate({ rotate: ["-24deg", "0deg"] }, { duration: 180, easing: "ease-out" });
      last = pin;
      frame = requestAnimationFrame(watch);
    };
    if (!calm) watch();
    const timer = setTimeout(() => { setSpinning(false); onWin?.(won!); }, calm ? 0 : duration);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, [spinning]);

  const slices = prizes.map((p, i) => `${p.color} ${i * step}deg ${(i + 1) * step}deg`).join(", ");
  return (
    <div className="wheel" data-spinning={spinning || undefined} data-won={(!spinning && won !== null) || undefined} style={{ "--wheel-ms": `${duration}ms`, "--step": `${step}deg`, "--angle": `${angle}deg` } as CSSProperties}>
      <i className="wheel-flap" ref={flap} aria-hidden="true" />
      <div className="wheel-disc" ref={disc} aria-hidden="true" style={{ background: `conic-gradient(from ${-step / 2}deg, ${slices})` }}>
        {prizes.map((p, i) => <span key={p.name} data-hit={won === i || undefined} style={{ rotate: `${i * step}deg` }}><img src={p.image} alt="" draggable={false} /><i /></span>)}
      </div>
      <button type="button" aria-disabled={spinning} onClick={spin}>Spin</button>
      <p role="status">{spinning ? "Round it goes" : won === null ? "One spin a day" : <>You won <b>{prizes[won].name}</b></>}</p>
    </div>
  );
}
