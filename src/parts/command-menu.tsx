import { useId, useState, type CSSProperties, type ReactNode } from "react";
import "./command-menu.css";

type Props = {
  items: { label: string; icon: ReactNode; keys?: string }[];
  placeholder?: string;
  onRun?: (label: string) => void;
  /** Rows that fit before the list scrolls. */
  rows?: number;
  /** In ms. */
  duration?: number;
};

export function CommandMenu({ items, placeholder = "What do you want to do?", onRun, rows = 5, duration = 220 }: Props) {
  const [text, setText] = useState("");
  const [at, setAt] = useState(0);
  const id = useId();
  const q = text.trim().toLowerCase();
  const found = items.filter((i) => i.label.toLowerCase().includes(q));
  const move = (to: number, el: HTMLElement) => {
    const next = (to + found.length) % found.length;
    setAt(next);
    el.closest(".palette")!.querySelectorAll("[role=option]")[next]?.scrollIntoView({ block: "nearest" });
  };
  /** Shows which letters matched. */
  const mark = (label: string) => {
    const i = label.toLowerCase().indexOf(q);
    return q ? <>{label.slice(0, i)}<mark>{label.slice(i, i + q.length)}</mark>{label.slice(i + q.length)}</> : label;
  };

  return (
    <div className="palette" style={{ "--at": at, "--seen": Math.min(rows, Math.max(1, found.length)), "--rows": rows, "--palette-ms": `${duration}ms` } as CSSProperties}>
      <div className="palette-field">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.3-4.3" /></svg>
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={id}
          aria-activedescendant={found.length ? `${id}-${at}` : undefined}
          aria-label={placeholder}
          placeholder={placeholder}
          autoComplete="off"
          value={text}
          onChange={(e) => { setText(e.target.value); setAt(0); }}
          onKeyDown={(e) => {
            if (!found.length) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); move(at + (e.key === "ArrowDown" ? 1 : -1), e.currentTarget); }
            if (e.key === "Enter") onRun?.(found[at].label);
          }}
        />
        <kbd>esc</kbd>
      </div>
      <div className="palette-list">
        <ul role="listbox" id={id} aria-label="Commands">
          {found.map((item, i) => (
            <li key={item.label} id={`${id}-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => { setAt(i); onRun?.(item.label); }}>
              <i aria-hidden="true">{item.icon}</i>{mark(item.label)}{item.keys && <kbd>{item.keys}</kbd>}
            </li>
          ))}
        </ul>
        {!found.length && <p role="status">Nothing called “{text}”</p>}
      </div>
    </div>
  );
}
