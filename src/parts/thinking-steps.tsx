import { useId, useState, type CSSProperties } from "react";
import "./thinking-steps.css";

type Props = {
  steps: { title: string; text?: string }[];
  /** The step it is on, from 0. As many as there are steps means it has finished. */
  at: number;
  /** How long it took, for the line that stays. */
  seconds: number;
  /** In ms. */
  duration?: number;
  /** Time the light takes to run over the title, in ms. */
  sweep?: number;
};

export function ThinkingSteps({ steps, at, seconds, duration = 420, sweep = 1700 }: Props) {
  const done = at >= steps.length;
  // Open while it thinks, folded when it is done. After that it is up to the reader.
  const [open, setOpen] = useState(!done);
  const [was, setWas] = useState(done);
  if (was !== done) { setWas(done); setOpen(!done); }
  const id = useId();
  const title = done ? `Thought for ${seconds} seconds` : steps[at].title;

  return (
    <div className="think" data-done={done || undefined} style={{ "--think-ms": `${duration}ms`, "--sweep-ms": `${sweep}ms` } as CSSProperties}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="think-mark" aria-hidden="true"><i /><i /><i /></span>
        <span className="think-title" role="status"><span key={title}>{title}</span></span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6" /></svg>
      </button>
      <div id={id} className="think-fold" inert={!open} data-open={open || undefined}>
        <ol>
          {steps.map((step, i) => (
            <li key={step.title} data-on={i <= at || undefined} data-ok={i < at || undefined} aria-hidden={i > at}>
              <div><b>{step.title}</b>{step.text && <span>{step.text}</span>}</div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
