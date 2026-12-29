import { useState, type CSSProperties, type PointerEvent } from "react";
import "./candle-chart.css";

/** Open, high, low, close. */
export type Candle = [number, number, number, number];
type Props = {
  label: string;
  /** Oldest first. Add one at the end and the chart moves along. */
  candles: Candle[];
  format?: (value: number) => string;
  /** How many fit in view. */
  count?: number;
  /** How long the chart takes to move along, in ms. */
  duration?: number;
};

export function CandleChart({ label, candles, format = String, count = 18, duration = 600 }: Props) {
  const [at, setAt] = useState<number | null>(null);
  const first = Math.max(0, candles.length - count);
  const seen = candles.slice(first);
  const high = Math.max(...seen.map((c) => c[1])), low = Math.min(...seen.map((c) => c[2]));
  const y = (v: number) => ((high - v) / (high - low || 1)) * 100;

  const shown = seen[Math.min(at ?? seen.length - 1, seen.length - 1)];
  const change = (shown[3] / seen[0][0] - 1) * 100;
  const move = (e: PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(seen.length - 1, Math.floor(((e.clientX - box.left) / box.width) * count))));
  };

  return (
    <div className="candle" style={{ "--count": count, "--candle-ms": `${duration}ms` } as CSSProperties}>
      <div className="candle-head">
        <span>{label}<b>{format(shown[3])}</b></span>
        <span className="candle-change" data-down={change < 0 || undefined}>{change < 0 ? "−" : "+"}{Math.abs(change).toFixed(2)}%</span>
      </div>
      <div
        className="candle-plot"
        role="slider"
        tabIndex={0}
        aria-label={`${label}, candle`}
        aria-valuemin={1}
        aria-valuemax={seen.length}
        aria-valuenow={(at ?? seen.length - 1) + 1}
        aria-valuetext={`Open ${format(shown[0])}, high ${format(shown[1])}, low ${format(shown[2])}, close ${format(shown[3])}`}
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
          if (!by) return;
          e.preventDefault();
          setAt(Math.max(0, Math.min(seen.length - 1, (at ?? seen.length - 1) + by)));
        }}
      >
        {/* One extra on the left, so the oldest candle can slide out instead of vanishing. */}
        {candles.slice(Math.max(0, first - 1)).map(([o, h, l, c], n) => {
          const i = n + Math.max(0, first - 1);
          const box = { "--x": i - first, "--top": `${y(h)}%`, "--tall": `${y(l) - y(h)}%`, "--from": `${((h - Math.max(o, c)) / (h - l || 1)) * 100}%`, "--to": `${((Math.min(o, c) - l) / (h - l || 1)) * 100}%` };
          return <i key={i} data-down={c < o || undefined} data-on={i - first === at || undefined} data-gone={i < first || undefined} style={box as CSSProperties} />;
        })}
        <span className="candle-line" style={{ "--y": `${y(shown[3])}%` } as CSSProperties} />
      </div>
      <dl>{(["Open", "High", "Low", "Close"] as const).map((k, i) => <div key={k}><dt>{k}</dt><dd>{format(shown[i])}</dd></div>)}</dl>
    </div>
  );
}
