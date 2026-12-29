import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./dock.css";

type Props = {
  items: { label: string; icon: ReactNode; onClick?: () => void }[];
  /** Size of the icon under the pointer. 1 turns it off. */
  magnify?: number;
  /** How many icons to each side react. */
  reach?: number;
};

export function Dock({ items, magnify = 1.75, reach = 2.4 }: Props) {
  // Pointer position counted in icons, so 0.5 is the middle of the first one.
  const [at, setAt] = useState<number | null>(null);
  const [hop, setHop] = useState<number | null>(null);
  const row = useRef<HTMLUListElement>(null);

  const track = (x: number) => {
    const box = row.current!.getBoundingClientRect();
    setAt(((x - box.left) / box.width) * items.length);
  };
  const size = (i: number) => {
    if (at === null) return 1;
    const far = Math.abs(at - (i + 0.5)) / reach;
    return far > 1 ? 1 : 1 + (magnify - 1) * Math.cos((far * Math.PI) / 2) ** 2;
  };

  return (
    <ul className="dock" ref={row} onPointerMove={(e) => e.pointerType !== "touch" && track(e.clientX)} onPointerLeave={() => setAt(null)}>
      {items.map((item, i) => (
        <li key={item.label} style={{ "--size": size(i) } as CSSProperties}>
          <button
            type="button"
            aria-label={item.label}
            data-hop={hop === i || undefined}
            onClick={() => { setHop(i); item.onClick?.(); }}
            onAnimationEnd={() => setHop(null)}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && setAt(i + 0.5)}
            onBlur={() => setAt(null)}
          >
            {item.icon}
          </button>
          <span aria-hidden="true" data-on={(at !== null && Math.floor(at) === i) || undefined}>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
