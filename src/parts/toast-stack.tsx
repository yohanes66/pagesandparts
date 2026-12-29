import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import "./toast-stack.css";

export type Toast = { id: number; title: string; text: string; icon: ReactNode; color: string };
type Props = {
  /** Newest last. */
  toasts: Toast[];
  onDismiss: (id: number) => void;
  /** How far each older toast peeks out, in em. */
  peek?: number;
  /** Space between toasts once the stack opens, in em. */
  gap?: number;
};

export function ToastStack({ toasts, onDismiss, peek = 0.8, gap = 0.6 }: Props) {
  const [open, setOpen] = useState(false);
  const [drag, setDrag] = useState<{ id: number; x: number } | null>(null);
  const [gone, setGone] = useState<number[]>([]);
  const from = useRef(0);
  const live = toasts.filter((t) => !gone.includes(t.id));

  const move = (e: PointerEvent) => drag && setDrag({ ...drag, x: Math.max(0, e.clientX - from.current) });
  const drop = () => {
    if (drag && drag.x > 80) setGone([...gone, drag.id]);
    setDrag(null);
  };

  return (
    <ol
      className="toasts"
      aria-label="Notifications"
      data-open={open || undefined}
      style={{ "--peek": `${peek}em`, "--gap": `${gap}em`, "--count": live.length } as CSSProperties}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      {toasts.map((toast) => {
        const leaving = gone.includes(toast.id);
        const back = leaving ? 0 : live.length - 1 - live.indexOf(toast);
        return (
          <li
            key={toast.id}
            role="status"
            data-gone={leaving || undefined}
            data-held={drag?.id === toast.id || undefined}
            style={{ "--back": back, "--drag": drag?.id === toast.id ? `${drag.x}px` : "0px" } as CSSProperties}
            onPointerDown={(e) => {
              if ((e.target as Element).closest("button")) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              from.current = e.clientX;
              setDrag({ id: toast.id, x: 0 });
            }}
            onPointerMove={move}
            onPointerUp={drop}
            onPointerCancel={() => setDrag(null)}
            onTransitionEnd={(e) => {
              if (!leaving || e.propertyName !== "transform") return;
              setGone(gone.filter((id) => id !== toast.id));
              onDismiss(toast.id);
            }}
          >
            <i style={{ background: toast.color }} aria-hidden="true">{toast.icon}</i>
            <span><b>{toast.title}</b>{toast.text}</span>
            <button type="button" aria-label={`Dismiss ${toast.title}`} onClick={() => setGone([...gone, toast.id])}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          </li>
        );
      })}
    </ol>
  );
}
