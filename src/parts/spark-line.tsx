import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./spark-line.css";

type Props = {
  label: string;
  /** Any number of series with the same number of points. */
  series: Record<string, number[]>;
  format?: (value: number) => string;
  /** How long the line takes to change shape, in ms. */
  morph?: number;
  /** 0 draws straight lines between the points, 1 a full curve. */
  smooth?: number;
};

const W = 320, H = 110;

export function SparkLine({ label, series, format = String, morph = 600, smooth = 1 }: Props) {
  const names = Object.keys(series);
  const [name, setName] = useState(names[0]);
  const points = useMorph(series[name], morph);
  const [at, setAt] = useState(points.length - 1);

  const low = Math.min(...points), high = Math.max(...points);
  const x = (i: number) => (i / (points.length - 1)) * W;
  const y = (v: number) => H - 8 - ((v - low) / (high - low || 1)) * (H - 24);
  const line = curve(points.map((v, i) => [x(i), y(v)]), smooth);

  return (
    <div className="spark" style={{ "--x": `${(x(at) / W) * 100}%`, "--y": `${(y(points[at]) / H) * 100}%` } as CSSProperties}>
      <div className="spark-head">
        <span>{label}<b>{format(Math.round(points[at]))}</b></span>
        <div role="group" aria-label="Period">
          {names.map((n) => <button type="button" key={n} aria-pressed={n === name} onClick={() => setName(n)}>{n}</button>)}
        </div>
      </div>
      <div className="spark-plot">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="spark-area" d={`${line}V${H}H0Z`} />
          <path className="spark-stroke" d={line} pathLength="1" />
        </svg>
        <span className="spark-guide" /><span className="spark-dot" />
        {/* A range input does the scrubbing, so arrow keys and touch come for free. */}
        <input
          type="range"
          min={0}
          max={points.length - 1}
          value={at}
          aria-label={`${label}, point`}
          aria-valuetext={format(series[name][at])}
          onChange={(e) => setAt(+e.target.value)}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            const box = e.currentTarget.getBoundingClientRect();
            setAt(Math.max(0, Math.min(points.length - 1, Math.round(((e.clientX - box.left) / box.width) * (points.length - 1)))));
          }}
        />
      </div>
    </div>
  );
}

/** A curve through evenly spaced points. It leans with the data at every point and never swings past a high or a low. */
function curve(p: [number, number][], smooth: number) {
  const step = p[1][0] - p[0][0];
  const slope = p.slice(1).map(([, y], i) => (y - p[i][1]) / step);
  const lean = p.map((_, i) => {
    const [a, b] = [slope[i - 1] ?? slope[i], slope[i] ?? slope[i - 1]];
    return a * b <= 0 ? 0 : Math.sign(a) * Math.min(Math.abs(a + b) / 2, 2 * Math.abs(a), 2 * Math.abs(b));
  });
  const reach = (step / 3) * smooth;
  return p.map(([x, y], i) => (i ? `C${x - step + reach} ${p[i - 1][1] + lean[i - 1] * reach} ${x - reach} ${y - lean[i] * reach} ${x} ${y}` : `M${x} ${y}`)).join("");
}

/** Eases an array of numbers towards the target. */
function useMorph(target: number[], ms: number) {
  const [now, setNow] = useState(target);
  const last = useRef(target);
  useEffect(() => {
    const from = last.current;
    if (from === target) return;
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches || !ms;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(t) {
      const p = quick ? 1 : Math.min(1, Math.max(0, (t - start) / ms));
      const e = 1 - (1 - p) ** 4;
      last.current = p === 1 ? target : target.map((v, i) => from[i] + (v - from[i]) * e);
      setNow(last.current);
      if (p < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, ms]);
  return now;
}
