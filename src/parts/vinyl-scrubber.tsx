import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./vinyl-scrubber.css";

type Props = {
  title?: string;
  subtitle?: string;
  /** Timeline length, in seconds. */
  duration: number;
  /** Start here when used without a controlled position. */
  initialTime?: number;
  /** Seek this many seconds for one complete turn of the record. */
  secondsPerTurn?: number;
  /** Connect a media element's current time and playback state for real media. */
  position?: number;
  playing?: boolean;
  onSeek?: (seconds: number) => void;
  onPlayingChange?: (playing: boolean) => void;
};

const clamp = (value: number, max: number) => Math.min(max, Math.max(0, Number.isFinite(value) ? value : 0));
const timecode = (seconds: number) => {
  const n = Math.floor(seconds);
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
};

export function VinylScrubber({
  title = "Studio take", subtitle = "FIELD NOTES / 01", duration,
  initialTime = 0, secondsPerTurn = 48, position, playing,
  onSeek, onPlayingChange,
}: Props) {
  const length = Number.isFinite(duration) ? Math.max(1, duration) : 1;
  const [localTime, setLocalTime] = useState(() => clamp(initialTime, length));
  const [localPlaying, setLocalPlaying] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [turn, setTurn] = useState(0);
  const current = clamp(position ?? localTime, length);
  const running = playing ?? localPlaying;
  const gesture = useRef<{ id: number; angle: number; elapsed: number; seconds: number; turn: number; centerX: number | null; width: number } | null>(null);
  const currentRef = useRef(current);
  currentRef.current = current;

  const seek = (seconds: number) => {
    const next = clamp(seconds, length);
    if (position === undefined) setLocalTime(next);
    onSeek?.(next);
  };
  const play = (next: boolean) => {
    if (playing === undefined) setLocalPlaying(next);
    onPlayingChange?.(next);
  };

  // The demo has a real elapsed timeline but no audio. A controlled instance uses
  // the parent media element's clock instead.
  useEffect(() => {
    if (position !== undefined || !running || dragging) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = Math.min(1, (now - last) / 1000);
      last = now;
      setLocalTime((value) => clamp(value + delta, length));
    }, 100);
    return () => window.clearInterval(timer);
  }, [running, dragging, length, position !== undefined]);

  useEffect(() => {
    if (position === undefined && playing === undefined && localPlaying && current >= length) {
      setLocalPlaying(false);
      onPlayingChange?.(false);
    }
  }, [current, length, localPlaying, playing, position, onPlayingChange]);

  const angleAt = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    return Math.hypot(x, y) < rect.width * 0.12 ? undefined : Math.atan2(y, x) * 180 / Math.PI;
  };
  const start = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || gesture.current) return;
    // On the grooves use angular movement. Give the spindle a horizontal
    // scrub gesture too, so a drag never gets stuck on its undefined angle.
    const angle = angleAt(e);
    gesture.current = { id: e.pointerId, angle: angle ?? 0, elapsed: 0, seconds: current, turn, centerX: angle === undefined ? e.clientX : null, width: e.currentTarget.getBoundingClientRect().width };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    if (g.centerX !== null) {
      g.elapsed = (e.clientX - g.centerX) / Math.max(1, g.width) * 360;
    } else {
      const angle = angleAt(e);
      if (angle === undefined) return;
      // Unwrap the angular delta across -180°/180° instead of jumping a side.
      g.elapsed += ((angle - g.angle + 540) % 360) - 180;
      g.angle = angle;
    }
    setTurn(g.turn + g.elapsed);
    seek(g.seconds + g.elapsed / 360 * Math.max(1, secondsPerTurn));
  };
  const release = (e: PointerEvent<HTMLDivElement>) => {
    if (gesture.current?.id !== e.pointerId) return;
    gesture.current = null;
    setDragging(false);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const jumps: Record<string, number> = {
      ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 15, PageDown: -15,
    };
    if (e.key === "Home" || e.key === "End" || e.key in jumps) {
      e.preventDefault();
      const next = e.key === "Home" ? 0 : e.key === "End" ? length : currentRef.current + jumps[e.key];
      const bounded = clamp(next, length);
      setTurn((value) => value + (bounded - currentRef.current) / Math.max(1, secondsPerTurn) * 360);
      seek(bounded);
    }
  };
  const toggle = () => {
    if (!running && current >= length) seek(0);
    play(!running);
  };
  const percent = current / length * 100;
  return (
    <div className="vinyl-deck" data-playing={running || undefined} data-dragging={dragging || undefined}
      style={{ "--vinyl-turn": `${turn}deg`, "--vinyl-arm": `${43 + percent * 0.19}deg`, "--vinyl-progress": `${percent}%` } as CSSProperties}>
      <div className="vinyl-face">
        <div className="vinyl-platter" aria-hidden="true" />
        <div className="vinyl-disc" role="slider" tabIndex={0}
          aria-label="Scrub the record" aria-valuemin={0} aria-valuemax={length}
          aria-valuenow={Math.round(current * 10) / 10} aria-valuetext={`${timecode(current)} of ${timecode(length)}`}
          onPointerDown={start} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
          onLostPointerCapture={release} onKeyDown={key}>
          <div className="vinyl-rotor" aria-hidden="true">
            <div className="vinyl-label"><span>SIDE A</span><i /><small>33 ⅓</small></div>
          </div>
        </div>
        <div className="vinyl-pin" aria-hidden="true" />
        <div className="vinyl-arm-base" aria-hidden="true"><i /></div>
        <div className="vinyl-arm" aria-hidden="true"><i className="vinyl-arm-stem" /><i className="vinyl-head" /><i className="vinyl-needle" /></div>
        <div className="vinyl-motor" aria-hidden="true"><span /><i /></div>
        <div className="vinyl-cue" aria-hidden="true">
          <svg viewBox="0 0 16 16"><path d="M3 7a5 5 0 1 1 6 5M3 3v4h4" /></svg>
          <span>Turn to seek</span>
        </div>
      </div>
      <div className="vinyl-controls">
        <button type="button" className="vinyl-play" aria-label={running ? "Pause playback" : "Play preview"} onClick={toggle}>
          {running ? <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4h3v12H6zM11 4h3v12h-3z" /></svg> :
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4.8 15 10l-8 5.2z" /></svg>}
        </button>
        <div className="vinyl-info">
          <div className="vinyl-meta"><div><strong>{title}</strong><small>{subtitle}</small></div><time>{timecode(current)}<span> / {timecode(length)}</span></time></div>
          <input className="vinyl-timeline" type="range" min={0} max={length} step={0.1}
            value={current} aria-label="Playback position" aria-valuetext={`${timecode(current)} of ${timecode(length)}`}
            onChange={(e) => {
              const next = Number(e.currentTarget.value);
              setTurn((value) => value + (next - current) / Math.max(1, secondsPerTurn) * 360);
              seek(next);
            }} />
        </div>
      </div>
    </div>
  );
}
