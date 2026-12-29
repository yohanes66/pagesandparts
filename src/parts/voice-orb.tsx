import type { CSSProperties } from "react";
import "./voice-orb.css";

type State = "idle" | "listening" | "thinking" | "speaking";
type Props = {
  state: State;
  /** How loud it is now, from 0 to 1. Ten times a second is enough. */
  level?: number;
  labels?: Record<State, string>;
  onPress?: () => void;
  /** Bars around the button. */
  bars?: number;
  /** Length of a bar at full volume, in em. */
  reach?: number;
};

const words: Record<State, string> = { idle: "Tap to talk", listening: "Listening", thinking: "One moment", speaking: "Tap to interrupt" };

export function VoiceOrb({ state, level = 0, labels = words, onPress, bars = 48, reach = 3 }: Props) {
  const heard = state === "listening" || state === "speaking" ? level : 0;
  return (
    <div className="orb" data-state={state} style={{ "--level": heard, "--reach": `${reach}em`, "--bars": bars } as CSSProperties}>
      <div className="orb-ring">
        {/* Every bar has its own share of the volume, so one number is enough to move them all. */}
        {Array.from({ length: bars }, (_, i) => <i key={i} style={{ "--i": i, "--own": (0.3 + 0.7 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.61))).toFixed(3) } as CSSProperties} />)}
        <button type="button" aria-label={labels[state]} onClick={onPress}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11.5" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3" /></svg>
          <span aria-hidden="true"><b /><b /><b /></span>
        </button>
      </div>
      <p role="status"><span key={state}>{labels[state]}</span></p>
    </div>
  );
}
