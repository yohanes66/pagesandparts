import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./cited-answer.css";

type Props = {
  /** The answer in order. Text with a `source` gets a number behind it, 0 is the first source. */
  parts: (string | { text: string; source: number })[];
  sources: { site: string; title: string; quote: string; color: string }[];
  /** Time the marker takes to run through the words, in ms. */
  sweep?: number;
  /** Time the card takes to move, in ms. */
  duration?: number;
};

export function CitedAnswer({ parts, sources, sweep = 600, duration = 420 }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(() => parts.findIndex((p) => typeof p !== "string"));
  const [arrow, setArrow] = useState(0);
  const now = parts[on];
  const source = sources[typeof now === "object" ? now.source : 0];

  // The card stays where it is, only its arrow travels to the number.
  useLayoutEffect(() => {
    const el = root.current!, mark = el.querySelector<HTMLElement>("button[data-on]");
    if (mark) setArrow((mark.getBoundingClientRect().x + mark.offsetWidth / 2 - el.getBoundingClientRect().x) / parseFloat(getComputedStyle(el).fontSize));
  }, [on]);

  return (
    <div className="cite" ref={root} style={{ "--cite-sweep": `${sweep}ms`, "--cite-ms": `${duration}ms`, "--arrow": `${arrow}em`, "--cite": source.color } as CSSProperties}>
      <p>
        {parts.map((p, i) => typeof p === "string" ? <span key={i}>{p}</span> : (
          <span key={i}>
            <mark data-on={i === on || undefined}>{p.text}</mark>
            <button type="button" data-on={i === on || undefined} aria-pressed={i === on} aria-label={`Source ${p.source + 1}, ${sources[p.source].site}`} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)}>{p.source + 1}</button>
          </span>
        ))}
      </p>
      <blockquote aria-live="polite">
        <div key={on}><i aria-hidden="true">{source.site[0]}</i><span><b>{source.title}</b><small>{source.site}</small></span><q>{source.quote}</q></div>
      </blockquote>
    </div>
  );
}
