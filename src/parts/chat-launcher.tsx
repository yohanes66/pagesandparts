import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import "./chat-launcher.css";

type Props = {
  name: string;
  /** Pictures of the same character, cut off at the waist by the edge it looks over. */
  poses: { idle: string; think: string; talk: string; happy: string };
  greeting: string;
  replies: { ask: string; answer: string }[];
  onAsk?: (index: number) => void;
  /** How far it comes up from behind the button, in em. */
  peek?: number;
  /** Time it thinks before it answers, in ms. */
  delay?: number;
};

export function ChatLauncher({ name, poses, greeting, replies, onAsk, peek = 8, delay = 1300 }: Props) {
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState<number[]>([]);
  const [answered, setAnswered] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const id = useId();
  const busy = answered < asked.length;

  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setAnswered(asked.length), delay);
    return () => clearTimeout(timer);
  }, [busy, asked.length]);
  useEffect(() => { log.current!.scrollTo({ top: log.current!.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [asked.length, answered]);

  const pose = busy ? "think" : answered ? "happy" : open ? "talk" : "idle";
  return (
    <div className="helper" data-open={open || undefined} style={{ "--peek": `${peek}em` } as CSSProperties} onKeyDown={(e) => { if (e.key === "Escape" && open) { setOpen(false); button.current!.focus(); } }}>
      <div className="helper-panel" id={id} role="dialog" aria-label={`Chat with ${name}`} inert={!open}>
        <div className="helper-top" aria-hidden="true">{Object.entries(poses).map(([p, src]) => <img key={p} src={src} alt="" data-on={p === pose || undefined} draggable={false} />)}</div>
        <div className="helper-sheet">
          <div className="helper-log" ref={log} aria-live="polite">
            <p>{greeting}</p>
            {asked.map((r, i) => (
              <div key={i}>
                <p data-me>{replies[r].ask}</p>
                {i < answered ? <p>{replies[r].answer}</p> : <p className="helper-dots" aria-label={`${name} is thinking`}><i /><i /><i /></p>}
              </div>
            ))}
          </div>
          <div className="helper-asks">
            {replies.map((r, i) => <button key={r.ask} type="button" aria-disabled={busy || asked.includes(i)} onClick={() => { if (busy || asked.includes(i)) return; setAsked([...asked, i]); onAsk?.(i); }}>{r.ask}</button>)}
          </div>
        </div>
      </div>
      <div className="helper-corner">
        {/* Stands behind the button and looks over it. */}
        <div className="helper-peek" aria-hidden="true"><img src={poses.idle} alt="" draggable={false} /></div>
        <button type="button" ref={button} aria-expanded={open} aria-controls={id} aria-label={open ? "Close the chat" : `Chat with ${name}`} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14a2 2 0 012 2v8a2 2 0 01-2 2h-6l-4.5 3.5V17H5a2 2 0 01-2-2V7a2 2 0 012-2z" /></svg>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6" /></svg>
        </button>
      </div>
    </div>
  );
}
