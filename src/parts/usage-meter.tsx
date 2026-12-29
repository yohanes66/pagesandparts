import { useState, type CSSProperties, type ReactNode } from "react";
import "./usage-meter.css";

type Props = {
  label: string;
  parts: { name: string; value: number; color: string }[];
  limit: number;
  format?: (value: number) => string;
  /** Shown once the plan is nearly full, a button for example. */
  children?: ReactNode;
  /** When that is, in percent. */
  warn?: number;
  /** In ms. */
  duration?: number;
};

export function UsageMeter({ label, parts, limit, format = String, children, warn = 80, duration = 700 }: Props) {
  const [at, setAt] = useState<number | null>(null);
  const used = parts.reduce((a, p) => a + p.value, 0);
  const share = Math.round((used / limit) * 100);
  const state = share >= 100 ? "full" : share >= warn ? "near" : undefined;
  // Past the limit the bar is full, and the parts share it.
  const whole = Math.max(limit, used);

  return (
    <div className="usage" data-state={state} style={{ "--usage-ms": `${duration}ms` } as CSSProperties}>
      <div className="usage-head"><span>{label}<b>{format(used)}</b></span><span>{share}% of {format(limit)}</span></div>
      <div className="usage-bar" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={Math.min(used, limit)} aria-valuetext={`${format(used)} of ${format(limit)}`}>
        {parts.map((p, i) => <i key={p.name} data-dim={(at !== null && at !== i) || undefined} style={{ "--w": `${(p.value / whole) * 100}%`, "--i": i, background: p.color } as CSSProperties} />)}
      </div>
      <ul onPointerLeave={() => setAt(null)}>
        {parts.map((p, i) => <li key={p.name} data-dim={(at !== null && at !== i) || undefined} onPointerEnter={() => setAt(i)}><i style={{ background: p.color }} />{p.name}<b>{format(p.value)}</b></li>)}
      </ul>
      <div className="usage-warn" inert={!state}><div><p role="status">{state === "full" ? "You are over the limit" : state ? "Almost full" : ""}</p>{children}</div></div>
    </div>
  );
}
