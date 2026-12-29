import { useId, useState, type CSSProperties } from "react";
import "./accordion.css";

type Props = {
  items: { title: string; text: string }[];
  /** How long a row takes to open, in ms. */
  duration?: number;
  /** Space around the open row, in em. */
  gap?: number;
};

export function Accordion({ items, duration = 420, gap = 0.6 }: Props) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();

  return (
    <div className="acc" style={{ "--acc-ms": `${duration}ms`, "--acc-gap": `${gap}em` } as CSSProperties}>
      {items.map((item, i) => (
        <section
          key={item.title}
          className="acc-row"
          data-open={open === i || undefined}
          // Rows next to the open one, and the first and last, get round corners on that side.
          data-top={i === 0 || open === i || open === i - 1 || undefined}
          data-bottom={i === items.length - 1 || open === i || open === i + 1 || undefined}
        >
          <h3>
            <button type="button" id={`${id}-${i}`} aria-expanded={open === i} aria-controls={`${id}-${i}-text`} onClick={() => setOpen(open === i ? null : i)}>
              {item.title}
              <span className="acc-icon" aria-hidden="true" />
            </button>
          </h3>
          <div className="acc-body" id={`${id}-${i}-text`} role="region" aria-labelledby={`${id}-${i}`} inert={open !== i}>
            <div><p>{item.text}</p></div>
          </div>
        </section>
      ))}
    </div>
  );
}
