import { useState, type CSSProperties } from "react";
import "./expand-gallery.css";

type Props = {
  items: { photo: string; title: string; text: string }[];
  /** How many times wider the open photo is. */
  grow?: number;
  /** In ms. */
  duration?: number;
};

export function ExpandGallery({ items, grow = 5, duration = 620 }: Props) {
  const [open, setOpen] = useState(0);

  return (
    <div className="expand" style={{ "--expand-grow": grow, "--expand-ms": `${duration}ms` } as CSSProperties}>
      {items.map((item, i) => (
        <button type="button" key={item.title} aria-expanded={i === open} aria-label={item.title} onClick={() => setOpen(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}>
          <img src={item.photo} alt="" draggable={false} />
          <span className="expand-text"><b>{item.title}</b>{item.text}</span>
        </button>
      ))}
    </div>
  );
}
