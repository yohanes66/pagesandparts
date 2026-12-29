import { useId, useState, type CSSProperties, type ReactNode } from "react";
import "./receipt-list.css";

type Props = {
  items: { id: string; title: string; note: string; amount: number; color: string; icon: ReactNode; lines: [label: string, value: string][] }[];
  format?: (amount: number) => string;
  /** How long a receipt takes to print, in ms. */
  duration?: number;
  /** How many stops the printer makes on the way. */
  steps?: number;
};

export function ReceiptList({ items, format = String, duration = 700, steps = 6 }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const id = useId();

  return (
    <ul className="receipts" data-open={open !== null || undefined} style={{ "--print": `${duration}ms`, "--feed": `steps(${steps}, jump-start)` } as CSSProperties}>
      {items.map((item) => {
        const on = open === item.id;
        return (
          <li key={item.id} data-on={on || undefined}>
            <button type="button" aria-expanded={on} aria-controls={id + item.id} onClick={() => setOpen(on ? null : item.id)}>
              <i style={{ background: item.color }} aria-hidden="true">{item.icon}</i>
              <span>{item.title}<small>{item.note}</small></span>
              <b data-in={item.amount > 0 || undefined}>{item.amount > 0 ? "+" : "−"}{format(Math.abs(item.amount))}</b>
            </button>
            <div className="receipts-slot" id={id + item.id} inert={!on}>
              <div>
                <dl>{item.lines.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
