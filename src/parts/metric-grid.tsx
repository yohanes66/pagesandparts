import { useState, type CSSProperties } from "react";
import "./metric-grid.css";

type Props = {
  /** Four of them. */
  items: { label: string; value: string; change: number; points: number[] }[];
  /** How much bigger the open tile gets. */
  grow?: number;
  /** In ms. */
  duration?: number;
};

export function MetricGrid({ items, grow = 1.8, duration = 520 }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  // The open tile takes the larger share of its row and of its column.
  const tracks = (side: number | null) => (side === null ? "1fr 1fr" : side ? `1fr ${grow}fr` : `${grow}fr 1fr`);
  const line = (points: number[]) => {
    const low = Math.min(...points), high = Math.max(...points);
    return points.map((p, i) => `${i ? "L" : "M"}${((i / (points.length - 1)) * 100).toFixed(1)} ${(36 - ((p - low) / (high - low || 1)) * 32).toFixed(1)}`).join("");
  };

  return (
    <div className="metrics" style={{ gridTemplateColumns: tracks(open === null ? null : open % 2), gridTemplateRows: tracks(open === null ? null : Math.floor(open / 2)), "--metrics-ms": `${duration}ms` } as CSSProperties}>
      {items.slice(0, 4).map((item, i) => (
        <button type="button" key={item.label} aria-expanded={open === i} data-small={(open !== null && open % 2 !== i % 2) || undefined} onClick={() => setOpen(open === i ? null : i)}>
          <span>{item.label}</span>
          <b>{item.value}</b>
          <small data-down={item.change < 0 || undefined}>{item.change < 0 ? "−" : "+"}{Math.abs(item.change)}%</small>
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d={`${line(item.points)}V40H0Z`} /><path d={line(item.points)} /></svg>
        </button>
      ))}
    </div>
  );
}
