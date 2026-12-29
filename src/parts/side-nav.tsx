import { useState, type CSSProperties, type ReactNode } from "react";
import "./side-nav.css";

type Props = {
  label: string;
  items: { label: string; icon: ReactNode; count?: number }[];
  start?: number;
  onSelect?: (index: number) => void;
  /** In ms. */
  duration?: number;
  /** Width when open, in em. */
  wide?: number;
};

export function SideNav({ label, items, start = 0, onSelect, duration = 380, wide = 15 }: Props) {
  const [at, setAt] = useState(start);
  const [small, setSmall] = useState(false);

  return (
    <nav className="side-nav" aria-label={label} data-small={small || undefined} style={{ "--at": at, "--nav-ms": `${duration}ms`, "--wide": `${wide}em` } as CSSProperties}>
      <button type="button" className="side-nav-fold" aria-expanded={!small} aria-label={small ? "Open the menu" : "Fold the menu"} onClick={() => setSmall(!small)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3.5" /><path d="M9.5 4.5v15" /></svg>
      </button>
      <ul>
        {items.map((item, i) => (
          <li key={item.label} style={{ "--i": i } as CSSProperties}>
            <button type="button" aria-current={i === at ? "page" : undefined} onClick={() => { setAt(i); onSelect?.(i); }}>
              <i aria-hidden="true">{item.icon}</i>
              <span>{item.label}</span>
              {item.count ? <b>{item.count}</b> : null}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
