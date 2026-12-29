import { useState, type CSSProperties } from "react";
import "./compare-bars.css";

type Props = {
  label: string;
  bars: { name: string; now: number; before: number }[];
  /** What the second set is, for example "Last year". */
  against?: string;
  format?: (value: number) => string;
  /** In ms. */
  duration?: number;
  /** Delay between bars, in ms. */
  stagger?: number;
};

export function CompareBars({ label, bars, against = "Last year", format = String, duration = 520, stagger = 35 }: Props) {
  const [both, setBoth] = useState(false);
  const [at, setAt] = useState<number | null>(null);
  const top = Math.max(...bars.flatMap((b) => [b.now, b.before]));
  const sum = (key: "now" | "before") => (at === null ? bars.reduce((a, b) => a + b[key], 0) : bars[at][key]);
  const now = sum("now"), before = sum("before");
  const change = Math.round((now / before - 1) * 100);

  return (
    <div className="versus" data-both={both || undefined} style={{ "--versus-ms": `${duration}ms`, "--versus-step": `${stagger}ms` } as CSSProperties}>
      <div className="versus-head">
        <span>{at === null ? label : bars[at].name}<b>{format(now)}</b></span>
        <button type="button" role="switch" aria-checked={both} onClick={() => setBoth(!both)}><i />{against}</button>
      </div>
      <p className="versus-note" aria-hidden={!both}><b data-down={change < 0 || undefined}>{change < 0 ? "−" : "+"}{Math.abs(change)}%</b> from {format(before)}</p>
      <ul onPointerLeave={() => setAt(null)}>
        {bars.map((bar, i) => (
          <li key={bar.name} style={{ "--i": i, "--now": bar.now / top, "--before": bar.before / top } as CSSProperties} data-dim={(at !== null && at !== i) || undefined}>
            <button type="button" aria-label={`${bar.name}, ${format(bar.now)}, ${against.toLowerCase()} ${format(bar.before)}`} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)}>
              <span className="versus-plot"><i /><i /></span>
              {bar.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
