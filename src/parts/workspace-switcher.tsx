import { useRef, useState, type CSSProperties } from "react";
import "./workspace-switcher.css";

type Props = {
  items: { id: string; name: string; note: string; color: string }[];
  onSwitch?: (id: string) => void;
  /** In ms. */
  duration?: number;
  /** 1 lands softly, 2 overshoots a lot. */
  bounce?: number;
};

export function WorkspaceSwitcher({ items, onSwitch, duration = 380, bounce = 1.2 }: Props) {
  const [id, setId] = useState(items[0].id);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const now = items.find((i) => i.id === id)!;
  const face = (item: Props["items"][number]) => <i key={item.id} style={{ background: item.color }} aria-hidden="true">{item.name[0]}</i>;
  const shut = () => {
    // Only hands the focus back when it was in the panel, which is about to go.
    if (button.current!.parentElement!.contains(document.activeElement)) button.current!.focus({ preventScroll: true });
    setOpen(false);
  };

  return (
    <div
      className="spaces"
      data-open={open || undefined}
      style={{ "--count": items.length, "--spaces-ms": `${duration}ms`, "--spaces-ease": `cubic-bezier(0.3, ${bounce}, 0.4, 1)` } as CSSProperties}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) return shut();
        const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (!by || !open) return;
        e.preventDefault();
        const rows = [...e.currentTarget.querySelectorAll<HTMLElement>("li button")];
        rows[(rows.indexOf(document.activeElement as HTMLElement) + by + rows.length) % rows.length].focus();
      }}
    >
      <button type="button" ref={button} className="spaces-now" aria-expanded={open} aria-label={`Workspace: ${now.name}`} onClick={() => setOpen(!open)}>
        <span className="spaces-face">{face(now)}</span>
        <span key={now.id}>{now.name}<small>{now.note}</small></span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path className="spaces-up" d="M8 9.5l4-4 4 4" /><path className="spaces-down" d="M8 14.5l4 4 4-4" /></svg>
      </button>
      <ul inert={!open}>
        {items.map((item, i) => (
          <li key={item.id} style={{ "--i": i } as CSSProperties}>
            <button type="button" aria-current={item.id === id || undefined} onClick={() => { setId(item.id); onSwitch?.(item.id); shut(); }}>
              {face(item)}<span>{item.name}<small>{item.note}</small></span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4L18 8" pathLength="1" /></svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
