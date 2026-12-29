import type { CSSProperties } from "react";
import "./gauge.css";

type Props = {
  label: string;
  value: number;
  max?: number;
  format?: (value: number) => string;
  /** Number of marks on the dial. */
  ticks?: number;
  /** In ms. */
  duration?: number;
  /** 1 stops dead, 2 swings well past the value. */
  swing?: number;
};

const SWEEP = 240;

export function Gauge({ label, value, max = 100, format = String, ticks = 41, duration = 900, swing = 1.5 }: Props) {
  const share = Math.max(0, Math.min(1, value / max));
  const turn = (p: number) => (p - 0.5) * SWEEP;

  return (
    <div className="gauge" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={format(value)} style={{ "--gauge-ms": `${duration}ms`, "--gauge-ease": `cubic-bezier(0.3, ${swing}, 0.45, 1)` } as CSSProperties}>
      <svg viewBox="0 0 200 152" aria-hidden="true">
        {Array.from({ length: ticks }, (_, i) => {
          const p = i / (ticks - 1);
          // The marks light up in the time the needle needs to pass them.
          return <line key={i} x1="100" x2="100" y1="8" y2={i % 10 ? 22 : 27} data-on={p <= share || undefined} data-zone={p > 0.85 ? "high" : p > 0.6 ? "mid" : undefined} style={{ rotate: `${turn(p).toFixed(2)}deg`, transitionDelay: `${Math.round(p * duration * 0.45)}ms` }} />;
        })}
        <g className="gauge-needle" style={{ rotate: `${turn(share).toFixed(2)}deg` }}><path d="M97.6 100L99 38a1 1 0 012 0l1.4 62z" /><circle cx="100" cy="100" r="7" /></g>
      </svg>
      <p><b>{format(value)}</b>{label}</p>
    </div>
  );
}
