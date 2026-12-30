import { useEffect, useId, useRef, useState } from "react";
import "./hourglass-loader.css";

export type HourglassLoaderProps = {
  /** Time for one pour, in milliseconds. */
  duration?: number;
  /** Start automatically and turn the hourglass again at the end of each pour. */
  auto?: boolean;
  /** Optional real loading progress, from 0 to 1. Takes precedence over the timer. */
  progress?: number;
  label?: string;
  /** Called once when a timed pour finishes. Not called for controlled progress. */
  onComplete?: () => void;
};

type Phase = "ready" | "running" | "paused" | "done" | "turning" | "settling";

const clamp = (n: number) => Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0));
const glass = "M43 28C29 44 29 63 39 82C48 101 69 108 82 118C86 121 87 123 87 126S86 131 82 134C69 144 48 151 39 170C29 189 29 208 43 224H137C151 208 151 189 141 170C132 151 111 144 98 134C94 131 93 129 93 126S94 121 98 118C111 108 132 101 141 82C151 63 151 44 137 28Z";
const chamber = "M45 31C33 46 34 64 43 81C52 98 71 108 84 120C88 124 88 128 84 132C71 144 52 154 43 171C34 188 33 206 45 221H135C147 206 146 188 137 171C128 154 109 144 96 132C92 128 92 124 96 120C109 108 128 98 137 81C146 64 147 46 135 31Z";

export function HourglassLoader({
  duration = 6500,
  auto = false,
  progress,
  label = "Loading",
  onComplete,
}: HourglassLoaderProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>(auto ? "running" : "ready");
  const [amount, setAmount] = useState(0);
  const [settle, setSettle] = useState(1);
  const [manual, setManual] = useState(false);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const value = useRef(0);
  const callback = useRef(onComplete);
  callback.current = onComplete;
  const time = Math.max(500, Number.isFinite(duration) ? duration : 6500);
  const controlled = typeof progress === "number";
  const p = controlled ? clamp(progress) : amount;
  const flowing = controlled ? p > 0 && p < 1 : phase === "running";
  const pct = Math.round(p * 100);
  const ariaText = controlled
    ? (p >= 1 ? "Complete" : label)
    : phase === "ready" ? "Ready to start" : phase === "paused" ? "Paused" : phase === "done" ? "Complete" : (phase === "turning" || phase === "settling") ? "Turning over" : label;

  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "40px" });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  // Switching duration keeps the same amount of sand instead of jumping the clock.
  useEffect(() => {
    if (controlled || phase !== "running" || !visible) return;
    let frame = 0;
    let previous = 0;
    let drawn = 0;
    const tick = (now: number) => {
      if (previous) value.current = clamp(value.current + (now - previous) / time);
      previous = now;
      if (now - drawn >= (reduced ? 240 : 32) || value.current === 1) {
        drawn = now;
        setAmount(value.current);
      }
      if (value.current === 1) {
        setPhase("done");
        callback.current?.();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, time, visible, reduced, controlled]);

  useEffect(() => {
    if (controlled || !auto || manual || phase !== "done" || !visible) return;
    const timer = setTimeout(() => setPhase("turning"), reduced ? 900 : 650);
    return () => clearTimeout(timer);
  }, [phase, auto, manual, visible, controlled, reduced]);

  useEffect(() => {
    if (controlled || phase !== "turning" || !visible) return;
    const timer = setTimeout(() => {
      value.current = 0;
      setAmount(0);
      setSettle(reduced ? 1 : 0);
      setPhase(reduced ? "running" : "settling");
    }, reduced ? 0 : 790);
    return () => clearTimeout(timer);
  }, [phase, visible, controlled, reduced]);

  // The inverted pile briefly redistributes under gravity before the new pour begins.
  useEffect(() => {
    if (phase !== "settling") return;
    if (reduced) { setSettle(1); setPhase("running"); return; }
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = clamp((now - start) / 230);
      setSettle(1 - Math.pow(1 - t, 2.4));
      if (t === 1) setPhase("running");
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, reduced]);

  const press = () => {
    if (phase === "turning" || phase === "settling") return;
    setManual(true);
    if (phase === "done") setPhase("turning");
    else if (phase === "running") setPhase("paused");
    else setPhase("running");
  };

  // Sand drops faster near the narrow neck than in the wide shoulder.
  const restingSurface = 125 - 70 * Math.sqrt(1 - p);
  const surface = !controlled && phase === "settling" ? 76 + (restingSurface - 76) * settle : restingSurface;
  const restingDip = Math.min(8, (124 - surface) * 0.45) * (flowing ? 1 : 0.64);
  const dip = !controlled && phase === "settling" ? 22 + (restingDip - 22) * settle : restingDip;
  const upper = `M20 ${surface} C57 ${surface - 2},73 ${surface},83 ${surface + dip * 0.68}Q90 ${surface + dip * 1.4} 97 ${surface + dip * 0.68}C107 ${surface},123 ${surface - 2},160 ${surface}V126H20Z`;

  // The grains form a widening angle-of-repose mound, then the whole sand bed rises.
  const spread = Math.min(77, 83 * Math.sqrt(p));
  const bed = 223 - Math.max(0, p - 0.18) * 57;
  const apex = bed - (6 + 16 * Math.min(1, p / 0.25)) * Math.min(1, Math.sqrt(p) * 4);
  const lower = `M${90 - spread} 226V${bed}C${90 - spread * 0.65} ${bed - 2},${90 - spread * 0.2} ${apex + 4},90 ${apex}C${90 + spread * 0.2} ${apex + 4},${90 + spread * 0.65} ${bed - 2},${90 + spread} ${bed}V226Z`;
  const url = (name: string) => `url(#${id}-${name})`;
  const grains = [0.05, 0.14, 0.29, 0.43, 0.57, 0.72, 0.85, 0.95];
  const caption = phase === "ready" ? "Start" : phase === "running" ? "Pause" : phase === "paused" ? "Resume" : phase === "done" ? "Turn over" : "Turning…";
  return (
    <div ref={root} className="hg-loader" data-state={controlled ? (p === 1 ? "done" : "running") : phase} data-controlled={controlled || undefined}>
      <div className="hg-stage" aria-hidden="true">
        <div className="hg-shadow" />
        <svg className="hg-body" viewBox="0 0 180 252" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
          <defs>
            <clipPath id={`${id}-inside`}><path d={chamber}/></clipPath>
            <linearGradient id={`${id}-glass`} x1="30" y1="80" x2="151" y2="105" gradientUnits="userSpaceOnUse">
              <stop stopColor="#d5f3fa" stopOpacity=".7"/>
              <stop offset=".12" stopColor="#f8ffff" stopOpacity=".31"/>
              <stop offset=".38" stopColor="#a3c5d0" stopOpacity=".12"/>
              <stop offset=".63" stopColor="#ecfaff" stopOpacity=".08"/>
              <stop offset=".84" stopColor="#eefaff" stopOpacity=".46"/>
              <stop offset="1" stopColor="#81a8b6" stopOpacity=".49"/>
            </linearGradient>
            <linearGradient id={`${id}-edge`} x1="34" y1="42" x2="145" y2="218" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fff" stopOpacity=".95"/>
              <stop offset=".28" stopColor="#d9e6e9" stopOpacity=".8"/>
              <stop offset=".47" stopColor="#82a5b2" stopOpacity=".62"/>
              <stop offset=".79" stopColor="#f6fdff" stopOpacity=".87"/>
              <stop offset="1" stopColor="#8aa3ac" stopOpacity=".78"/>
            </linearGradient>
            <linearGradient id={`${id}-sand`} x1="0" x2=".86" y1="0" y2="1" gradientUnits="objectBoundingBox">
              <stop stopColor="#ffdf9d"/>
              <stop offset=".32" stopColor="#e8b66b"/>
              <stop offset=".77" stopColor="#cf944f"/>
              <stop offset="1" stopColor="#b8783e"/>
            </linearGradient>
            <linearGradient id={`${id}-wood`} x1="18" y1="0" x2="162" y2="0" gradientUnits="userSpaceOnUse">
              <stop stopColor="#35251d"/>
              <stop offset=".10" stopColor="#594032"/>
              <stop offset=".33" stopColor="#765343"/>
              <stop offset=".53" stopColor="#8a6250"/>
              <stop offset=".8" stopColor="#51382d"/>
              <stop offset="1" stopColor="#32241e"/>
            </linearGradient>
            <linearGradient id={`${id}-metal`} x1="18" y1="0" x2="162" y2="0" gradientUnits="userSpaceOnUse">
              <stop stopColor="#796044"/>
              <stop offset=".14" stopColor="#c4a66d"/>
              <stop offset=".35" stopColor="#e5c78a"/>
              <stop offset=".5" stopColor="#d0ac6e"/>
              <stop offset=".81" stopColor="#a17a49"/>
              <stop offset="1" stopColor="#684d32"/>
            </linearGradient>
            <linearGradient id={`${id}-top`} x1="20" y1="9" x2="155" y2="24" gradientUnits="userSpaceOnUse">
              <stop stopColor="#93725c"/>
              <stop offset=".37" stopColor="#b28a6d"/>
              <stop offset=".72" stopColor="#765241"/>
              <stop offset="1" stopColor="#624233"/>
            </linearGradient>
            <pattern id={`${id}-texture`} width="12" height="10" patternUnits="userSpaceOnUse">
              <circle cx="1.6" cy="1.4" r=".42" fill="#9d6537" opacity=".65"/>
              <circle cx="7.1" cy="5.6" r=".38" fill="#fff0bf" opacity=".95"/>
              <circle cx="10.4" cy="2.8" r=".28" fill="#84512f" opacity=".72"/>
              <circle cx="3.7" cy="8.3" r=".31" fill="#fff0bb" opacity=".88"/>
              <circle cx="9.4" cy="9" r=".31" fill="#ad7040" opacity=".7"/>
            </pattern>
            <g id={`${id}-cap`}>
              {/* Turned walnut with a narrow brass bezel and visible rolled lip. */}
              <path d="M17 13C17 5 50 2 90 2S163 5 163 13V25C163 34 130 38 90 38S17 34 17 25Z" fill={url("wood")} stroke="#34271f" strokeWidth=".85"/>
              <ellipse cx="90" cy="13" rx="72.3" ry="10.5" fill={url("top")} stroke="#d0ac89" strokeOpacity=".55" strokeWidth="1"/>
              <ellipse cx="90" cy="13" rx="64.2" ry="7.9" stroke="#624435" strokeOpacity=".48" strokeWidth=".68"/>
              <ellipse cx="90" cy="13" rx="56" ry="5.9" stroke="#f4d4a6" strokeOpacity=".27" strokeWidth=".6"/>
              <path d="M18 20C33 28 69 29.5 90 29.5S146 28 162 20V25C152 32.2 118 35 90 35S29 32.2 18 25Z" fill={url("metal")}/>
              <path d="M19 20.5C34 28.1 66 29 90 29S146 28.1 161 20.5" stroke="#ffdf9d" strokeWidth=".8" strokeOpacity=".9"/>
              <path d="M20 27C44 36 136 36 160 27" stroke="#3d2b22" strokeWidth="1.1" strokeOpacity=".74"/>
              <path d="M25 17C43 22 72 23.7 97 23.7C124 23.7 141 21 155 17" stroke="#c39d7e" strokeWidth=".6" strokeOpacity=".42"/>
            </g>
          </defs>
          <g className="hg-turn">
            <path d={glass} fill={url("glass")} stroke={url("edge")} strokeWidth="2"/>
            <path d={chamber} stroke="#5c7c88" strokeWidth=".66" opacity=".36"/>
            <g clipPath={url("inside")}>
              {/* Each bowl has its own physically bounded reservoir. */}
              {p < 0.999 && <g>
                <path d={upper} fill={url("sand")}/>
                <path d={upper} fill={url("texture")} opacity=".64"/>
                <path d={upper.split("V126")[0]} stroke="#ffe3ac" strokeWidth=".95" strokeOpacity=".85"/>
              </g>}
              {p > 0.0001 && <g>
                <path d={lower} fill={url("sand")}/>
                <path d={lower} fill={url("texture")} opacity=".68"/>
                <path d={lower} stroke="#fff0bd" strokeWidth=".58" strokeOpacity=".66"/>
              </g>}
              {flowing && p < 1 && <g opacity={Math.min(1, (1 - p) * 9)}>
                <path d={`M90 124Q89.7 142 90 ${Math.max(130, apex + 2)}`} stroke="#dca15a" strokeWidth="1.35" strokeLinecap="round" opacity=".75"/>
                {!reduced && grains.map((offset, i) => {
                  const t = (p * time / 580 + offset) % 1;
                  const cy = 126 + (Math.max(130, apex + 2) - 126) * (0.25 * t + 0.75 * t * t);
                  const cx = 90 + Math.sin(i * 2.31 + t * 3) * (0.5 + Math.pow(t, 5) * 1.7);
                  return <circle key={i} cx={cx} cy={cy} r={i % 3 === 0 ? ".67" : ".47"} fill={i % 2 ? "#b67b45" : "#ffe0a2"} />;
                })}
              </g>}
              {/* Curved liquid-like glints are on the glass, not the sand. */}
              <path d="M47 37C37 53 41 71 48 85S69 103 83 116M47 215C37 199 41 181 48 167S69 149 83 136" stroke="#f7ffff" strokeWidth="4.4" strokeLinecap="round" opacity=".53"/>
              <path d="M54 36C47 49 47 60 51 70M54 216C47 203 47 192 51 182" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity=".79"/>
              <path d="M134 37C144 53 140 74 130 89S108 110 98 119M134 215C144 199 140 178 130 163S108 142 98 133" stroke="#7194a3" strokeWidth="2.2" strokeLinecap="round" opacity=".24"/>
              <path d="M138 42C144 55 140 72 135 81M138 210C144 197 140 180 135 171" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" opacity=".51"/>
            </g>
            <ellipse cx="90" cy="32" rx="47" ry="5" stroke="#e8f3f4" strokeWidth="1" opacity=".48"/>
            <ellipse cx="90" cy="220" rx="47" ry="5" stroke="#596c76" strokeWidth=".8" opacity=".32"/>
            <use href={`#${id}-cap`}/>
            <use href={`#${id}-cap`} transform="translate(0 214)"/>
          </g>
        </svg>
      </div>
      <div className="hg-controls">
        <div className="hg-copy">
          <div className="hg-info"><span role="status" aria-live="polite">{ariaText}</span><b aria-hidden="true">{pct}%</b></div>
          <div className="hg-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
            <span className="hg-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
        {!controlled && <button type="button" className="hg-action" onClick={press} aria-disabled={phase === "turning" || phase === "settling" || undefined}>
          {phase === "running" ? <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><rect x="6" y="4" width="2.75" height="12" rx=".7"/><rect x="11.25" y="4" width="2.75" height="12" rx=".7"/></svg>
            : phase === "done" || phase === "turning" || phase === "settling" ? <svg aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M15.8 6.5A6.6 6.6 0 0 0 4 9M4.2 13.5A6.6 6.6 0 0 0 16 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><path d="M12.8 6.5h3.4V3.1M7.2 13.5H3.8v3.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
            : <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M7 4.9a.8.8 0 0 1 1.22-.68l7.4 5.1a.82.82 0 0 1 0 1.36l-7.4 5.1A.8.8 0 0 1 7 15.1z"/></svg>}
          {caption}
        </button>}
      </div>
    </div>
  );
}
