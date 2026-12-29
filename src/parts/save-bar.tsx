import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./save-bar.css";

type Props = {
  /** How many things were changed. The bar comes up as soon as this is more than 0. */
  changes: number;
  onSave: () => unknown;
  onReset: () => void;
  /** Raise this when someone tries to leave, and the bar asks for attention. */
  nudge?: number;
  /** How far it shakes, in em. */
  shake?: number;
  /** How long "Saved" stays, in ms. */
  stay?: number;
};

export function SaveBar({ changes, onSave, onReset, nudge = 0, shake = 0.7, stay = 1400 }: Props) {
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const save = async () => {
    setState("saving");
    try {
      await onSave();
      setState("saved");
      timer.current = window.setTimeout(() => setState("idle"), stay);
    } catch {
      setState("idle"); // The changes are still there, so the bar stays up to try again.
    }
  };
  // A change made while "Saved" is still up counts at once.
  const now = state === "saved" && changes ? "idle" : state;
  const up = changes > 0 || now !== "idle";

  return (
    <div className="save" data-up={up || undefined} data-state={now} data-nudge={nudge ? (nudge % 2 ? "a" : "b") : undefined} inert={!up} style={{ "--shake": `${shake}em` } as CSSProperties}>
      <div className="save-bar">
        <span className="save-dot" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.5 12.5l3.8 3.7L17.8 8.5" pathLength="1" /></svg></span>
        <span role="status" key={now}>{now === "saved" ? "Saved" : now === "saving" ? "Saving" : up ? `${changes} unsaved ${changes === 1 ? "change" : "changes"}` : ""}</span>
        <span className="save-actions" inert={now !== "idle"}>
          <button type="button" onClick={onReset}>Reset</button>
          <button type="button" onClick={save}>Save</button>
        </span>
      </div>
    </div>
  );
}
