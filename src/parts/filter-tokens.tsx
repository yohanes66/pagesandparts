import { useRef, useState, type CSSProperties } from "react";
import "./filter-tokens.css";

type Props = {
  /** What can be filtered, with the values to choose from. */
  fields: Record<string, string[]>;
  value?: Record<string, string>;
  onChange?: (filters: Record<string, string>) => void;
  /** In ms. */
  duration?: number;
  /** 1 lands softly, 2 overshoots a lot. */
  bounce?: number;
};

export function FilterTokens({ fields, value = {}, onChange, duration = 320, bounce = 1.4 }: Props) {
  const [on, setOn] = useState(value);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const left = Object.keys(fields).filter((f) => !(f in on));
  const change = (next: Record<string, string>) => { setOn(next); onChange?.(next); };

  const remove = async (field: string, token: HTMLElement) => {
    // The token folds up first, so what follows slides over instead of jumping.
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      await token.animate([{ width: `${token.offsetWidth}px`, opacity: 1 }, { width: "0px", marginRight: `-${getComputedStyle(token.parentElement!).columnGap}`, opacity: 0 }], { duration: duration * 0.7, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" }).finished;
    }
    setOn((now) => { const { [field]: _, ...rest } = now; onChange?.(rest); return rest; });
  };

  return (
    <div
      className="tokens"
      ref={root}
      style={{ "--tokens-ms": `${duration}ms`, "--tokens-ease": `cubic-bezier(0.3, ${bounce}, 0.4, 1)` } as CSSProperties}
      onKeyDown={(e) => { if (e.key === "Escape" && open) { setOpen(false); root.current!.querySelector<HTMLElement>(".tokens-add")!.focus(); } }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    >
      {Object.entries(on).map(([field, now]) => {
        const values = fields[field];
        return (
          <span className="tokens-one" key={field}>
            <button type="button" aria-label={`${field} is ${now}. Change`} onClick={() => change({ ...on, [field]: values[(values.indexOf(now) + 1) % values.length] })}>
              {field}<small>is</small><b key={now}>{now}</b>
            </button>
            <button type="button" aria-label={`Remove ${field}`} onClick={(e) => remove(field, e.currentTarget.parentElement!)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg></button>
          </span>
        );
      })}
      {left.length > 0 && (
        <span className="tokens-more">
          <button type="button" className="tokens-add" aria-expanded={open} onClick={() => setOpen(!open)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>Filter</button>
          <span className="tokens-menu" inert={!open}>
            {left.map((field, i) => <button type="button" key={field} style={{ "--i": i } as CSSProperties} onClick={() => { change({ ...on, [field]: fields[field][0] }); setOpen(false); }}>{field}</button>)}
          </span>
        </span>
      )}
    </div>
  );
}
