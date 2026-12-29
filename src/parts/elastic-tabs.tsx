import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import "./elastic-tabs.css";

type Props = {
  tabs: { label: string; panel: ReactNode }[];
  /** How long the pill takes to arrive, in ms. */
  duration?: number;
  /** How much later the back edge follows. 1 moves as one piece, 2 stretches a lot. */
  stretch?: number;
};

export function ElasticTabs({ tabs, duration = 260, stretch = 1.9 }: Props) {
  const [[now, before], setTab] = useState([0, 0]);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const n = tabs.length;
  const forward = now >= before;

  const go = (to: number) => to !== now && setTab([to, now]);
  const key = (e: KeyboardEvent) => {
    const to = { ArrowRight: (now + 1) % n, ArrowLeft: (now - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
    (list.current!.children[to] as HTMLElement).focus();
  };
  // Both edges travel the same distance. The one in front is quicker, which is what stretches the pill.
  const edge = (front: boolean) => `${duration * (front ? 1 : stretch)}ms`;

  return (
    <div className="etabs" style={{ "--from": forward ? 1 : -1 } as CSSProperties}>
      <div className="etabs-bar" style={{
        "--left": `${(now / n) * 100}%`, "--right": `${((n - 1 - now) / n) * 100}%`,
        "--left-ms": edge(!forward), "--right-ms": edge(forward),
      } as CSSProperties}>
        <span className="etabs-pill" />
        <div className="etabs-list" role="tablist" ref={list} onKeyDown={key}>
          {tabs.map((tab, i) => (
            <button type="button" role="tab" key={tab.label} id={`${id}-${i}`} aria-controls={`${id}-panel`} aria-selected={i === now} tabIndex={i === now ? 0 : -1} onClick={() => go(i)}>{tab.label}</button>
          ))}
        </div>
      </div>
      <div className="etabs-panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${now}`} key={now}>{tabs[now].panel}</div>
    </div>
  );
}
