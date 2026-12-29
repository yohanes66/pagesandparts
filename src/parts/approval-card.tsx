import { useState, type CSSProperties } from "react";
import "./approval-card.css";

type Answer = "once" | "always" | "no";
type Props = {
  /** What it wants to do, as a question. */
  question: string;
  /** The exact command, address or file. */
  detail: string;
  /** What can go wrong. */
  note?: string;
  onAnswer?: (answer: Answer) => void;
  /** Without an answer it is refused after this time, in seconds. */
  wait?: number;
  /** In ms. */
  duration?: number;
};

const said: Record<Answer, string> = { once: "Allowed this time", always: "Always allowed", no: "Not allowed" };

export function ApprovalCard({ question, detail, note, onAnswer, wait = 20, duration = 460 }: Props) {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const say = (a: Answer) => { if (answer) return; setAnswer(a); onAnswer?.(a); };

  return (
    <div className="permit" data-answer={answer ?? undefined} style={{ "--permit-ms": `${duration}ms`, "--wait": `${wait}s` } as CSSProperties}>
      <div className="permit-head">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path className="permit-shield" d="M12 3l7.5 2.8v5.7c0 4.7-3.2 7.8-7.5 9.5-4.3-1.7-7.5-4.8-7.5-9.5V5.8z" /><path className="permit-ask" pathLength="1" d="M12 8.2v4M12 15.6v.01" /><path className="permit-yes" pathLength="1" d="M8.5 12.2l2.5 2.4 4.5-5" /><path className="permit-no" pathLength="1" d="M9.2 9.4l5.6 5.6M14.8 9.4l-5.6 5.6" /></svg>
        <span role="status"><b key={answer ?? "ask"}>{answer ? said[answer] : question}</b></span>
      </div>
      <code>{detail}</code>
      <div className="permit-fold" inert={!!answer}>
        <div>
          {note && <p>{note}</p>}
          <div className="permit-actions">
            {/* The ring is the clock. It holds still while you point at the card or have the focus in it. */}
            <button type="button" onClick={() => say("no")}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" pathLength="1" onAnimationEnd={() => say("no")} /></svg>Don't allow</button>
            <button type="button" onClick={() => say("always")}>Always</button>
            <button type="button" onClick={() => say("once")}>Allow once</button>
          </div>
        </div>
      </div>
    </div>
  );
}
