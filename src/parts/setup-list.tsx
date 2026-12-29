import { useId, useState, type CSSProperties } from "react";
import "./setup-list.css";

type Props = {
  title: string;
  steps: { id: string; title: string; text: string; action: string }[];
  /** Ids of the steps that are already done. */
  done?: string[];
  onDone?: (id: string) => void;
  /** In ms. */
  duration?: number;
  /** Time between the tick and the next step opening, in ms. */
  pause?: number;
};

export function SetupList({ title, steps, done = [], onDone, duration = 420, pause = 350 }: Props) {
  const [ready, setReady] = useState(done);
  const next = (list: string[]) => steps.find((s) => !list.includes(s.id))?.id;
  const [open, setOpen] = useState(next(done));
  const id = useId();
  const share = ready.length / steps.length;

  const finish = (step: string) => {
    const list = [...ready, step];
    setReady(list);
    onDone?.(step);
    // First the tick, then the next step. Together they are hard to follow.
    setTimeout(() => setOpen(next(list)), pause);
  };

  return (
    <div className="setup" data-all={share === 1 || undefined} style={{ "--setup-ms": `${duration}ms`, "--share": share } as CSSProperties}>
      <div className="setup-head">
        <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" /><circle cx="18" cy="18" r="14" pathLength="1" /><path d="M11.5 18.5l4.5 4.3 8.5-9" pathLength="1" /></svg>
        <span><b>{share === 1 ? "You are all set" : title}</b><small role="status">{ready.length} of {steps.length} done</small></span>
      </div>
      <ol>
        {steps.map((step) => {
          const ok = ready.includes(step.id), on = open === step.id;
          return (
            <li key={step.id} data-ok={ok || undefined} data-on={on || undefined}>
              <button type="button" aria-expanded={on} aria-controls={id + step.id} disabled={ok} onClick={() => setOpen(on ? undefined : step.id)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12.4l2.8 2.7L16.2 9.4" pathLength="1" /></svg>
                <span>{step.title}</span>
              </button>
              <div id={id + step.id} inert={!on || ok}><div><p>{step.text}</p><button type="button" onClick={() => finish(step.id)}>{step.action}</button></div></div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
