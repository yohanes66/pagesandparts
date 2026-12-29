import { useEffect, useState, type CSSProperties } from "react";
import "./api-key.css";

type Props = {
  name: string;
  value: string;
  /** Letters at the front that are always readable. */
  open?: number;
  copy?: (value: string) => unknown;
  /** Delay between letters, in ms. */
  stagger?: number;
  /** How long the key stays readable, in ms. */
  stay?: number;
};

export function ApiKey({ name, value, open = 8, copy = (text) => navigator.clipboard.writeText(text), stagger = 18, stay = 5000 }: Props) {
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!shown) return;
    // Nobody remembers to hide a key, so it does that itself.
    const timer = setTimeout(() => setShown(false), stay);
    return () => clearTimeout(timer);
  }, [shown, stay]);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="key" data-shown={shown || undefined} style={{ "--key-step": `${stagger}ms`, "--stay": `${stay}ms` } as CSSProperties}>
      <div className="key-head">
        <span>{name}</span>
        <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)}>{shown ? "Hide" : "Show"}</button>
        <button type="button" data-copied={copied || undefined} onClick={async () => { await copy(value); setCopied(true); }}><span role="status">{copied ? "Copied" : "Copy"}</span></button>
      </div>
      <code>
        <span className="key-sr">{shown ? value : `${value.slice(0, open)}, hidden`}</span>
        {[...value].map((letter, i) => (
          <span key={i} aria-hidden="true" data-open={i < open || undefined} style={{ "--i": Math.max(0, i - open) } as CSSProperties}>
            {/* The letter is only in the page while it may be read. */}
            <i>{i < open || shown ? letter : "\u00a0"}</i><i>•</i>
          </span>
        ))}
      </code>
      <span className="key-time" aria-hidden="true" />
    </div>
  );
}
