import { useState, type CSSProperties } from "react";
import "./agent-timeline.css";

type Props = {
  label: string;
  /** Start and end in seconds. The end may still be unknown. */
  calls: { name: string; from: number; to?: number; color: string; text: string }[];
  /** Seconds since the start. */
  now: number;
  /** Time between two updates of `now`, so the bars glide from one to the next. In ms. */
  glide?: number;
  /** Space between two rows, in em. */
  gap?: number;
};

export function AgentTimeline({ label, calls, now, glide = 100, gap = 0.5 }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const begun = calls.filter((c) => c.from <= now).length;
  const running = calls.filter((c) => c.from <= now && (c.to === undefined || c.to > now)).length;
  // Never shorter than four seconds, otherwise the first bar fills the row at once.
  const span = Math.max(4, now);
  const show = picked !== null && picked < begun ? picked : begun - 1;

  return (
    <div className="lanes" style={{ "--glide": `${glide}ms`, "--gap": `${gap}em` } as CSSProperties}>
      <div className="lanes-head"><b>{label}</b><span>{now.toFixed(1)} s</span></div>
      <ul>
        {calls.map((call, i) => {
          const on = i < begun, end = Math.min(call.to ?? now, now), busy = on && (call.to === undefined || call.to > now);
          return (
            <li key={call.name} data-on={on || undefined}>
              <button type="button" disabled={!on} aria-pressed={i === show} onClick={() => setPicked(i === picked ? null : i)} style={{ "--from": call.from / span, "--size": Math.max(0, end - call.from) / span, "--lane": call.color } as CSSProperties}>
                <span>{call.name}</span>
                <span className="lanes-track"><i data-busy={busy || undefined} /></span>
                <small>{on && `${(end - call.from).toFixed(1)} s`}</small>
              </button>
            </li>
          );
        })}
      </ul>
      {/* Follows the newest call until you pick one. */}
      <p key={show}>{show >= 0 ? calls[show].text : "Getting ready"}</p>
      <span className="lanes-sr" role="status">{running ? `${running} running` : begun === calls.length ? "All done" : ""}</span>
    </div>
  );
}
