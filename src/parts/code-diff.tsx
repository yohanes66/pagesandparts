import { useId, useState, type CSSProperties } from "react";
import "./code-diff.css";

export type DiffLine = { kind: "context" | "remove" | "add"; text: string };
export type DiffHunk = {
  id: string;
  title: string;
  oldStart: number;
  newStart: number;
  lines: DiffLine[];
};
export type ReviewState = "pending" | "accepted" | "rejected";
type Props = {
  file: string;
  hunks: DiffHunk[];
  /** The local review decisions. This component does not edit a repository. */
  onReview?: (decisions: Record<string, ReviewState>) => void;
  /** Expand/collapse duration, in milliseconds. */
  duration?: number;
  /** Code row height, in em. */
  lineHeight?: number;
};

const syntax = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`|\/\/.*|\b(?:export|function|const|let|return|if|else|async|await|new|import|from|type|interface|number|string|boolean|null|undefined|true|false)\b|\b\d+(?:\.\d+)?\b)/g;

function Code({ text }: { text: string }) {
  return <>{text.split(syntax).map((part, i) => {
    if (!(i % 2)) return part;
    const color = part.startsWith("//") ? "comment" : /^["'`]/.test(part) ? "string" : /^\d/.test(part) ? "number" : "keyword";
    return <span key={i} className={"cd-syntax-" + color}>{part}</span>;
  })}</>;
}

function Mark({ kind }: { kind: "file" | "chevron" | "check" | "cross" | "reset" }) {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="cd-icon">
    {kind === "file" ? <><path d="M5 2.8h6l4 4v10.4H5z"/><path d="M11 2.8v4h4M7.9 10.2h4.2M7.9 13.1h3"/></> :
      kind === "chevron" ? <path d="m8 5.5 4.5 4.5L8 14.5"/> :
      kind === "check" ? <path d="m4.8 10.1 3.3 3.3 7.1-7"/> :
      kind === "cross" ? <path d="m6.2 6.2 7.6 7.6m0-7.6-7.6 7.6"/> :
      <><path d="M5.2 6.7A6.1 6.1 0 1 1 4.3 12"/><path d="M5.2 2.9v4.4h4.4"/></>}
  </svg>;
}

function numbered(hunk: DiffHunk) {
  let old = hunk.oldStart, next = hunk.newStart;
  return hunk.lines.map(line => ({
    ...line,
    old: line.kind === "add" ? null : old++,
    next: line.kind === "remove" ? null : next++,
  }));
}
function range(start: number, count: number) { return count === 1 ? String(start) : start + "," + count; }

export function CodeDiff({ file, hunks, onReview, duration = 330, lineHeight = 1.82 }: Props) {
  const uid = useId();
  const [open, setOpen] = useState<string | null>(hunks[0]?.id ?? null);
  const [decisions, setDecisions] = useState<Record<string, ReviewState>>({});
  const reviewed = hunks.filter(h => decisions[h.id] && decisions[h.id] !== "pending").length;
  const additions = hunks.reduce((sum, h) => sum + h.lines.filter(l => l.kind === "add").length, 0);
  const removals = hunks.reduce((sum, h) => sum + h.lines.filter(l => l.kind === "remove").length, 0);
  const change = (id: string, state: ReviewState) => {
    const next = { ...decisions, [id]: decisions[id] === state ? "pending" as const : state };
    setDecisions(next);
    onReview?.(next);
  };
  const reset = () => {
    setDecisions({});
    setOpen(hunks[0]?.id ?? null);
    onReview?.({});
  };

  return <section className="cd-review" aria-label="Code diff review" style={{ "--cd-ms": Math.max(0, duration) + "ms", "--cd-line": Math.max(1.2, lineHeight) + "em" } as CSSProperties}>
    <header className="cd-header">
      <div className="cd-file"><span className="cd-file-icon"><Mark kind="file"/></span><span><small>Changes</small><strong title={file}>{file}</strong></span></div>
      <div className="cd-summary">
        <span className="cd-plus">+{additions}</span><span className="cd-minus">−{removals}</span>
        <button type="button" className="cd-reset" onClick={reset} aria-label="Reset review" title="Reset review"><Mark kind="reset"/></button>
      </div>
    </header>
    <div className="cd-progress-row">
      <div className="cd-progress" aria-hidden="true">{hunks.map(h => <i key={h.id} data-state={decisions[h.id] ?? "pending"}/>)}</div>
      <span role="status">{reviewed}/{hunks.length} reviewed</span>
    </div>
    <div className="cd-hunks">
      {hunks.map((hunk, i) => {
        const expanded = open === hunk.id;
        const state = decisions[hunk.id] ?? "pending";
        const oldCount = hunk.lines.filter(l => l.kind !== "add").length;
        const newCount = hunk.lines.filter(l => l.kind !== "remove").length;
        const bodyId = uid + "-hunk-" + i;
        return <article className="cd-hunk" key={hunk.id} data-state={state} data-open={expanded}>
          <button type="button" className="cd-toggle" aria-expanded={expanded} aria-controls={bodyId} onClick={() => setOpen(expanded ? null : hunk.id)}>
            <span className="cd-chevron"><Mark kind="chevron"/></span>
            <span className="cd-hunk-label"><b>{hunk.title}</b><small>@@ −{range(hunk.oldStart, oldCount)} +{range(hunk.newStart, newCount)} @@</small></span>
            <span className="cd-state"><i/>{state === "accepted" ? "Accepted" : state === "rejected" ? "Rejected" : "Pending"}</span>
          </button>
          <div id={bodyId} className="cd-drawer" aria-hidden={!expanded} inert={!expanded}>
            <div className="cd-drawer-inner">
              <div className="cd-code" role="table" aria-label={hunk.title + " diff"}>
                <div className="cd-code-head" role="row"><span role="columnheader">Old</span><span role="columnheader">New</span><span role="columnheader" aria-label="Change"/><span role="columnheader">TypeScript</span></div>
                {numbered(hunk).map((line, j) => <div className="cd-line" data-kind={line.kind} role="row" key={j}>
                  <span className="cd-num" role="cell">{line.old}</span><span className="cd-num" role="cell">{line.next}</span>
                  <span className="cd-sign" role="cell" aria-label={line.kind}>{line.kind === "add" ? "+" : line.kind === "remove" ? "−" : " "}</span>
                  <code role="cell"><Code text={line.text}/></code>
                </div>)}
              </div>
              <div className="cd-actions">
                <span>{state === "pending" ? "Review this hunk" : "Decision saved locally"}</span>
                <button type="button" className="cd-reject" aria-pressed={state === "rejected"} onClick={() => change(hunk.id, "rejected")}><Mark kind="cross"/>Reject</button>
                <button type="button" className="cd-accept" aria-pressed={state === "accepted"} onClick={() => change(hunk.id, "accepted")}><Mark kind="check"/>Accept</button>
              </div>
            </div>
          </div>
        </article>;
      })}
      {hunks.length === 0 && <p className="cd-empty">No changes to review.</p>}
    </div>
  </section>;
}
