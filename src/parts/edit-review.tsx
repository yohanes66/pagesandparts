import { useState, type CSSProperties } from "react";
import "./edit-review.css";

type Edit = { from: string; to: string };
type Props = {
  /** The text in order. An edit with an empty `from` adds words, one with an empty `to` takes them out. */
  parts: (string | Edit)[];
  /** Gets the final text once every edit has an answer. */
  onDone?: (text: string) => void;
  /** In ms. */
  duration?: number;
  /** Time before it moves on to the next edit, in ms. */
  pause?: number;
};

export function EditReview({ parts, onDone, duration = 380, pause = 300 }: Props) {
  const edits = parts.flatMap((p, i) => (typeof p === "string" ? [] : [i]));
  const [answers, setAnswers] = useState<Record<number, "kept" | "undone">>({});
  const [at, setAt] = useState(edits[0]);
  const left = edits.filter((i) => !answers[i]).length;

  const answer = (say: "kept" | "undone") => {
    if (!left) { setAnswers({}); setAt(edits[0]); return; }
    if (answers[at]) return;
    const next = { ...answers, [at]: say };
    setAnswers(next);
    const open = edits.filter((i) => !next[i]);
    if (!open.length) onDone?.(parts.map((p, i) => (typeof p === "string" ? p : next[i] === "kept" ? p.to : p.from)).join(""));
    // First you see what your answer did, then it moves on.
    else setTimeout(() => setAt(open.find((i) => i > at) ?? open[0]), pause);
  };

  return (
    <div className="edits" style={{ "--edits-ms": `${duration}ms` } as CSSProperties}>
      <p>
        {parts.map((p, i) => typeof p === "string" ? <span key={i}>{p}</span> : (
          <span key={i} className="edits-one" data-answer={answers[i]} data-now={(at === i && !answers[i]) || undefined} onClick={() => !answers[i] && setAt(i)}>
            {p.from && <del><span>{p.from}</span></del>}{p.to && <ins><span>{p.to}</span></ins>}
          </span>
        ))}
      </p>
      <div className="edits-bar">
        <span role="status">{left ? `Edit ${edits.indexOf(at) + 1} of ${edits.length}` : `${Object.values(answers).filter((a) => a === "kept").length} of ${edits.length} kept`}</span>
        <button type="button" disabled={!left} onClick={() => answer("undone")}>Undo</button>
        {/* The same button in the end, so the keyboard keeps its place. */}
        <button type="button" onClick={() => answer("kept")}>{left ? "Keep" : "Review again"}</button>
      </div>
    </div>
  );
}
