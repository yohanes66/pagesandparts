import type { CSSProperties } from "react";
import "./live-pulse.css";

type Props = {
  label: string;
  /** Newest last. Add one and drop the oldest, the ids tell the bars apart. */
  beats: { id: number; value: number }[];
  /** How many bars fit. */
  count?: number;
  /** Time a bar takes to move one place, in ms. The time between two beats makes one steady stream. */
  duration?: number;
};

export function LivePulse({ label, beats, count = 24, duration = 1000 }: Props) {
  // One more than fits, so the oldest can slide out of sight before it goes.
  const seen = beats.slice(-count - 1);
  const top = Math.max(...seen.map((b) => b.value), 1);
  const now = beats[beats.length - 1];

  return (
    <div className="pulse" style={{ "--count": count, "--pulse-ms": `${duration}ms` } as CSSProperties}>
      <div className="pulse-head">
        <span><i />{label}</span>
        <b key={now.id}>{now.value}</b>
      </div>
      <div className="pulse-plot" aria-hidden="true">
        <span className="pulse-top"><span>Peak {top}</span></span>
        {seen.map((beat, i) => <i key={beat.id} data-new={beat === now || undefined} style={{ "--slot": seen.length - 1 - i, "--tall": beat.value / top } as CSSProperties} />)}
      </div>
    </div>
  );
}
