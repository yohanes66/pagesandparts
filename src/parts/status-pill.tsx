import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./status-pill.css";

type State = "idle" | "loading" | "done" | "failed";
type Props = {
  state: State;
  labels: Record<State, string>;
  /** How long the pill takes to change width, in ms. */
  duration?: number;
  /** 1 lands softly, 2 overshoots a lot. */
  bounce?: number;
};

export function StatusPill({ state, labels, duration = 520, bounce = 1.5 }: Props) {
  const label = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => setWidth(label.current!.offsetWidth), [state, labels]);

  return (
    <div className="pill" role="status" data-state={state} style={{ "--pill-ms": `${duration}ms`, "--pill-ease": `cubic-bezier(0.3, ${bounce}, 0.4, 1)` } as CSSProperties}>
      <span className="pill-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <circle className="pill-dot" cx="12" cy="12" r="4" />
          <circle className="pill-ring" cx="12" cy="12" r="8.5" pathLength="1" />
          <path className="pill-check" d="M7 12.6l3.5 3.4L17.2 9" pathLength="1" />
          <path className="pill-cross" d="M8 8l8 8M16 8l-8 8" pathLength="1" />
        </svg>
      </span>
      <span className="pill-clip" style={{ width }}>
        <span ref={label} key={state}>{labels[state]}</span>
      </span>
    </div>
  );
}
