import { useRef, useState, type CSSProperties } from "react";
import "./slide-to-send.css";

type Props = {
  children?: string;
  done?: string;
  /** How far you have to get before letting go sends it, in percent. */
  threshold?: number;
  /** How fast the handle returns when you let go early, in ms. */
  springBack?: number;
  onSend?: () => void;
};

export function SlideToSend({ children = "Slide to send $250", done = "Sent to Laras", threshold = 85, springBack = 520, onSend }: Props) {
  const [at, setAt] = useState(0);
  const [state, setState] = useState<"idle" | "held" | "sent">("idle");
  const from = useRef({ x: 0, room: 1 });

  const send = () => { setAt(1); setState("sent"); onSend?.(); };
  const drop = () => {
    if (state !== "held") return;
    if (at * 100 >= threshold) return send();
    setState("idle");
    setAt(0);
  };

  return (
    <div className="send" data-state={state} style={{ "--at": at, "--send-back": `${springBack}ms` } as CSSProperties}>
      <span className="send-text" aria-hidden="true">{children}</span>
      <span className="send-fill" />
      <span
        className="send-thumb"
        role="slider"
        tabIndex={state === "sent" ? -1 : 0}
        aria-label={`${children}. Press the right arrow until it is full`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(at * 100)}
        onPointerDown={(e) => {
          if (e.button || state === "sent") return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const { offsetWidth: thumb, offsetLeft: left, parentElement: track } = e.currentTarget;
          from.current = { x: e.clientX, room: track!.clientWidth - thumb - 2 * left };
          setState("held");
        }}
        onPointerMove={(e) => state === "held" && setAt(Math.max(0, Math.min(1, (e.clientX - from.current.x) / from.current.room)))}
        onPointerUp={drop}
        onPointerCancel={() => { if (state === "held") { setState("idle"); setAt(0); } }}
        onKeyDown={(e) => {
          const by = { ArrowRight: 0.2, ArrowLeft: -0.2 }[e.key];
          if (!by || state === "sent") return;
          e.preventDefault();
          const next = Math.max(0, Math.min(1, at + by));
          if (next > 0.99) send(); else setAt(next);
        }}
        onBlur={() => state === "idle" && setAt(0)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path className="send-arrow" d="M5 12h14M13 6l6 6-6 6" /><path className="send-check" d="M6 12.6l4 3.9L18 8" pathLength="1" /></svg>
      </span>
      <span className="send-done" role="status">{state === "sent" && done}</span>
    </div>
  );
}
