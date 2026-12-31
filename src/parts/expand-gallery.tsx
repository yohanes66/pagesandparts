import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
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
  const lastTouch = useRef(-Infinity);
  const mouse = useRef<{ x: number; y: number } | null>(null);
  const rememberTouch = (event: PointerEvent) => {
    if (event.pointerType === "touch") lastTouch.current = performance.now();
  };
  const hover = (event: PointerEvent, index: number) => {
    if (event.pointerType !== "mouse") return;
    if ((event.nativeEvent as globalThis.MouseEvent & { sourceCapabilities?: { firesTouchEvents?: boolean } }).sourceCapabilities?.firesTouchEvents) return;
    const previous = mouse.current;
    mouse.current = { x: event.clientX, y: event.clientY };
    // An expanding photo can slide another card under a stationary trackpad
    // cursor, generating a new pointerenter. Only actual mouse movement may
    // select by hover, and compatibility mouse events must not undo a tap.
    if (previous?.x === event.clientX && previous.y === event.clientY) return;
    if (performance.now() - lastTouch.current < 800) return;
    setOpen(index);
  };

  return (
    <div className="expand" onPointerDownCapture={rememberTouch} onPointerUpCapture={rememberTouch}
      onPointerCancelCapture={rememberTouch} onPointerLeave={e => { if (e.pointerType === "mouse") mouse.current = null; }} style={{ "--expand-grow": grow, "--expand-ms": `${duration}ms` } as CSSProperties}>
      {items.map((item, i) => (
        <button type="button" key={item.title} aria-expanded={i === open} aria-label={item.title} onClick={() => setOpen(i)} onPointerMove={(e) => hover(e, i)}>
          <img src={item.photo} alt="" draggable={false} />
          <span className="expand-text"><b>{item.title}</b>{item.text}</span>
        </button>
      ))}
    </div>
  );
}
