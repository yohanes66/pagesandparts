import { useState, type CSSProperties } from "react";
import "./source-trace.css";

type Props = {
  left: string[];
  right: string[];
  /** Pairs of [left index, right index]. */
  links: [number, number][];
  /** How long one pulse takes to cross, in ms. */
  speed?: number;
  /** How round the lines are, 0 to 1. */
  curve?: number;
};

export function SourceTrace({ left, right, links, speed = 1400, curve = 0.5 }: Props) {
  const [active, setActive] = useState<[side: 0 | 1, index: number]>([0, 0]);
  const on = (link: [number, number]) => link[active[0]] === active[1];
  const lit = (side: 0 | 1, i: number) => (active[0] === side ? active[1] === i : links.some((l) => on(l) && l[side] === i));
  // Both columns fill the full height, so the middle of a row is easy to work out.
  const y = (side: 0 | 1, i: number) => ((i + 0.5) / [left, right][side].length) * 100;

  const column = (side: 0 | 1) => (
    <ul>
      {[left, right][side].map((text, i) => {
        const pick = () => setActive([side, i]);
        return (
          <li key={text}>
            <button type="button" data-on={lit(side, i) || undefined} aria-pressed={active[0] === side && active[1] === i} onClick={pick} onFocus={pick} onPointerEnter={(e) => e.pointerType === "mouse" && pick()}>{text}</button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="trace" style={{ "--trace-ms": `${speed}ms` } as CSSProperties}>
      {column(0)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {[...links].sort((a, b) => Number(on(a)) - Number(on(b))).map((link) => {
          const [a, b] = [y(0, link[0]), y(1, link[1])];
          const d = `M0 ${a}C${100 * curve} ${a} ${100 - 100 * curve} ${b} 100 ${b}`;
          return (
            <g key={link.join()} data-on={on(link) || undefined}>
              <path d={d} />
              {on(link) && <path className="trace-pulse" d={d} pathLength="1" key={active.join()} />}
            </g>
          );
        })}
      </svg>
      {column(1)}
    </div>
  );
}
