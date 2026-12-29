import { useState, type CSSProperties } from "react";
import "./context-meter.css";

type Props = {
  label: string;
  parts: { name: string; value: number; color: string }[];
  limit: number;
  format?: (value: number) => string;
  /** How many squares stand for the whole window. */
  cells?: number;
  /** Wait between two squares, in ms. */
  stagger?: number;
};

export function ContextMeter({ label, parts, limit, format = String, cells = 120, stagger = 6 }: Props) {
  const used = parts.reduce((sum, p) => sum + p.value, 0);
  const [over, setOver] = useState<number | null>(null);
  const [last, setLast] = useState({ used, by: 0 });
  if (last.used !== used) setLast({ used, by: used - last.used });

  // Which part a square belongs to. Even the smallest part gets one, so nothing is hidden.
  const owner = parts.flatMap((p, i) => Array<number>(p.value ? Math.max(1, Math.round((p.value / limit) * cells)) : 0).fill(i)).slice(0, cells);
  const freed = last.by < 0;

  return (
    <div className="ctx" style={{ "--late": `${stagger}ms` } as CSSProperties}>
      <div className="ctx-head">
        <b>{label}</b>
        <span key={used} data-freed={freed || undefined}>{freed ? `${format(-last.by)} freed` : `${format(Math.max(0, limit - used))} left`}</span>
      </div>
      <div className="ctx-grid" role="meter" aria-label={label} aria-valuenow={used} aria-valuemin={0} aria-valuemax={limit} aria-valuetext={`${format(used)} of ${format(limit)}`}>
        {Array.from({ length: cells }, (_, i) => {
          const part = owner[i];
          // Filling runs forwards, clearing runs backwards.
          return <i key={i} data-dim={(over !== null && part !== over) || undefined} data-on={part !== undefined || undefined} style={{ "--i": freed ? cells - i : i, background: parts[part]?.color } as CSSProperties} />;
        })}
      </div>
      <ul onPointerLeave={() => setOver(null)}>
        {parts.map((p, i) => (
          <li key={p.name}><button type="button" onPointerEnter={() => setOver(i)} onFocus={() => setOver(i)} onBlur={() => setOver(null)}><i style={{ background: p.color }} />{p.name}<span>{format(p.value)}</span></button></li>
        ))}
      </ul>
    </div>
  );
}
