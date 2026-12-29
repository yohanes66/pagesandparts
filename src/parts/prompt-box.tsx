import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./prompt-box.css";

type Props = {
  placeholder?: string;
  /** Things to ask, shown while the box is empty. */
  ideas?: string[];
  /** True while the answer is being written. The button stops it then. */
  busy?: boolean;
  onSend?: (text: string) => void;
  onStop?: () => void;
  /** In ms. */
  duration?: number;
  /** Lines before it starts to scroll. */
  rows?: number;
};

export function PromptBox({ placeholder = "Ask anything", ideas = [], busy = false, onSend, onStop, duration = 280, rows = 5 }: Props) {
  const [text, setText] = useState("");
  const [sent, setSent] = useState({ text: "", turn: 0 });
  const field = useRef<HTMLTextAreaElement>(null);
  const ready = text.trim().length > 0;

  // A textarea does not grow by itself. Measure what it needs and let the height travel there.
  useLayoutEffect(() => {
    const el = field.current!, em = parseFloat(getComputedStyle(el).fontSize), from = el.offsetHeight;
    el.style.height = "auto";
    const to = el.scrollHeight;
    el.style.height = `${from / em}em`;
    void el.offsetHeight;
    el.style.height = `${to / em}em`;
  }, [text]);

  const send = () => {
    if (busy || !ready) return;
    setSent({ text: text.trim(), turn: sent.turn + 1 });
    setText("");
    onSend?.(text.trim());
  };

  return (
    <div className="talk" data-busy={busy || undefined} style={{ "--talk-ms": `${duration}ms`, "--talk-rows": rows } as CSSProperties}>
      <div className="talk-box">
        {sent.turn > 0 && <span className="talk-ghost" key={sent.turn} aria-hidden="true">{sent.text}</span>}
        <textarea
          ref={field}
          rows={1}
          value={text}
          placeholder={busy ? "Writing an answer" : placeholder}
          aria-label={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // While an input method is open, Enter picks a word there.
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            send();
          }}
        />
        <button type="button" className="talk-send" aria-label={busy ? "Stop" : "Send"} disabled={!busy && !ready} onClick={busy ? onStop : send}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5.5M6 11.5l6-6 6 6" /></svg>
          <i />
        </button>
      </div>
      {ideas.length > 0 && (
        <div className="talk-ideas" inert={ready || busy}>
          {ideas.map((idea, i) => (
            <button key={idea} type="button" style={{ "--i": i } as CSSProperties} onClick={(e) => { setText(idea); if (document.activeElement === e.currentTarget) field.current!.focus(); }}>{idea}</button>
          ))}
        </div>
      )}
    </div>
  );
}
