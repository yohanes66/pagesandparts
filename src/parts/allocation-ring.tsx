import { useState, type CSSProperties } from "react";
import "./allocation-ring.css";

type Props = {
  label: string;
  parts: { name: string; value: number; color: string }[];
  format?: (value: number) => string;
  /** Width of the ring, in the units of a 100 wide drawing. */
  thickness?: number;
  /** Space between the parts, in percent of the ring. */
  gap?: number;
  duration?: number;
};

export function AllocationRing({ label, parts, format = String, thickness = 11, gap = 1.6, duration = 700 }: Props) {
  const [on, setOn] = useState<number | null>(null);
  const total = parts.reduce((n, p) => n + p.value, 0);
  const share = (v: number) => (v / total) * 100;
  let start = 0;

  return (
    <div className="ring" style={{ "--thick": thickness, "--ring-ms": `${duration}ms` } as CSSProperties} onPointerLeave={() => setOn(null)}>
      <div className="ring-dial">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {parts.map((p, i) => {
            const from = start;
            start += share(p.value);
            // pathLength makes the ring exactly 100 long, so a percentage is also a length.
            const size = Math.max(0.1, share(p.value) - gap);
            return <circle key={p.name} cx="50" cy="50" r="38" pathLength="100" stroke={p.color} strokeDasharray={`${size} ${100 - size}`} strokeDashoffset={-from} data-on={i === on || undefined} data-off={(on !== null && i !== on) || undefined} onPointerEnter={() => setOn(i)} />;
          })}
        </svg>
        <div className="ring-mid" key={on ?? "all"}>
          <span>{on === null ? label : parts[on].name}</span>
          <b>{on === null ? format(total) : `${Math.round(share(parts[on].value))}%`}</b>
        </div>
      </div>
      <ul>
        {parts.map((p, i) => (
          <li key={p.name}>
            <button type="button" data-on={i === on || undefined} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)} onClick={() => setOn(i)}>
              <i style={{ background: p.color }} aria-hidden="true" />{p.name}<b>{format(p.value)}</b>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
