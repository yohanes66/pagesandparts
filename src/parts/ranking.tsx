import type { CSSProperties } from "react";
import "./ranking.css";

type Props = {
  /** Change the values and the rows find their new places. */
  rows: { name: string; value: number; color: string }[];
  format?: (value: number) => string;
  /** In ms. */
  duration?: number;
  /** Delay between rows, in ms. */
  stagger?: number;
};

export function Ranking({ rows, format = String, duration = 700, stagger = 45 }: Props) {
  const order = [...rows].sort((a, b) => b.value - a.value);
  const top = order[0].value;

  return (
    // Rows stay in one order in the page and only move with transform, so nothing remounts.
    <ol className="rank" style={{ "--rows": rows.length, "--rank-ms": `${duration}ms`, "--rank-step": `${stagger}ms` } as CSSProperties}>
      {rows.map((row) => {
        const place = order.indexOf(row);
        return (
          <li key={row.name} aria-label={`${place + 1}. ${row.name}, ${format(row.value)}`} style={{ "--place": place, "--share": row.value / top, "--color": row.color } as CSSProperties} data-first={place === 0 || undefined}>
            <span className="rank-place">{place + 1}</span>
            <span className="rank-bar"><span>{row.name}</span></span>
            <span className="rank-value" style={{ "--v": Math.round(row.value) } as CSSProperties}>{format(row.value)}</span>
          </li>
        );
      })}
    </ol>
  );
}
