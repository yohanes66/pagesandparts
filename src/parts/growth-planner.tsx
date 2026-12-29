import { useState, type CSSProperties } from "react";
import "./growth-planner.css";

type Props = {
  format?: (value: number) => string;
  /** Monthly amount at the start, and the most you can pick. */
  start?: number;
  max?: number;
  /** Yearly return, in percent. An assumption, not a promise. */
  rate?: number;
  years?: number;
  /** How much longer each next bar takes, in ms. Longer instead of later, so they all follow the slider at once. */
  stagger?: number;
};

export function GrowthPlanner({ format = String, start = 200, max = 1000, rate = 6, years = 12, stagger = 25 }: Props) {
  const [monthly, setMonthly] = useState(start);
  const [on, setOn] = useState<number | null>(null);
  const r = rate / 1200;
  // What a payment at the end of every month is worth after n years.
  const worth = (m: number, n: number) => (r ? m * (((1 + r) ** (12 * n) - 1) / r) : m * 12 * n);
  const year = Math.min(on ?? years, years);
  const total = worth(monthly, year), paid = monthly * 12 * year;
  // Bars are measured against the largest plan, so they really grow with the slider.
  const top = worth(max, years);

  return (
    <div className="grow" style={{ "--grow-step": `${stagger}ms`, "--at": monthly / max } as CSSProperties}>
      <div className="grow-head">
        <span>After {year} {year === 1 ? "year" : "years"}<b>{format(Math.round(total))}</b></span>
        <dl><div><dt>You put in</dt><dd>{format(paid)}</dd></div><div><dt>Growth</dt><dd>{format(Math.round(total - paid))}</dd></div></dl>
      </div>
      <div className="grow-bars" aria-hidden="true" onPointerLeave={() => setOn(null)}>
        {Array.from({ length: years }, (_, i) => {
          const n = i + 1;
          // The square root keeps small plans visible.
          const tall = Math.sqrt(worth(monthly, n) / top) * 100;
          return (
            <span key={n} data-on={n === on || undefined} onPointerEnter={() => setOn(n)} style={{ "--i": i, "--tall": `${tall}%`, "--paid": `${((monthly * 12 * n) / worth(monthly, n)) * 100}%` } as CSSProperties}><i /></span>
          );
        })}
      </div>
      <label>
        <span>Every month<output>{format(monthly)}</output></span>
        <input type="range" min={25} max={max} step={25} value={monthly} aria-valuetext={`${format(monthly)} a month, ${format(Math.round(worth(monthly, years)))} after ${years} years`} onChange={(e) => setMonthly(+e.target.value)} />
      </label>
      <p>Example at {rate}% a year. Real returns go up and down.</p>
    </div>
  );
}
