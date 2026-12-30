import { memo, useEffect, useId, useRef, useState } from "react";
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

// Seeded, dense irregular mineral grains; no random hydration mismatch or bitmap asset.
const grainTone = ["#8c592c", "#b27b3f", "#efd097", "#fff0bc", "#d6a666", "#e8b979"];
const noise = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const grainTile = Array.from({ length: 225 }, (_, i) => {
  const col = i % 15, row = Math.floor(i / 15);
  return {
    x: (col + .22 + noise(i * 5 + 1) * .62) * 1.8,
    y: (row + .2 + noise(i * 5 + 2) * .66) * 1.8,
    rx: .37 + noise(i * 5 + 3) * .51,
    ry: .29 + noise(i * 5 + 4) * .48,
    tone: grainTone[Math.floor(noise(i * 5 + 5) * grainTone.length)],
    angle: Math.round(noise(i + 900) * 160),
  };
});
const SandPattern = memo(function SandPattern({ id }: { id: string }) {
  return <pattern id={id} width="27" height="27" patternUnits="userSpaceOnUse">
    {grainTile.map((g, i) => <ellipse key={i} cx={g.x} cy={g.y} rx={g.rx} ry={g.ry} fill={g.tone} opacity={.66 + noise(i + 2400) * .3} transform={`rotate(${g.angle} ${g.x} ${g.y})`}/>)}
    {grainTile.filter((_, i) => i % 19 === 0).map((g, i) => <circle className="hg-grain-glint" key={i} cx={g.x + .13} cy={g.y - .13} r=".49" fill="#fff9d8" opacity=".65" style={{ animationDelay: `-${(i * .29) % 2.4}s` }}/>)}
  </pattern>;
});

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
  const [turns, setTurns] = useState(0);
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
    if (controlled || phase !== "turning") return;
    const timer = setTimeout(() => {
      value.current = 0;
      setTurns((n) => n + 1);
      setAmount(0);
      setSettle(reduced ? 1 : 0);
      setPhase(reduced ? "running" : "settling");
    }, reduced ? 0 : 940);
    return () => clearTimeout(timer);
  }, [phase, controlled, reduced]);

  // The inverted pile briefly redistributes under gravity before the new pour begins.
  useEffect(() => {
    if (phase !== "settling") return;
    if (reduced) { setSettle(1); setPhase("running"); return; }
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = clamp((now - start) / 420);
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
  const surface = restingSurface;
  const restingDip = Math.min(8, (124 - surface) * 0.45) * (flowing ? 1 : 0.64);
  const dip = restingDip;
  // A dry pile has a slightly rough boundary and a shallow funnel, not a glossy meniscus.
  const upperPoints = Array.from({ length: 51 }, (_, i) => {
    const x = 20 + i * (140 / 50);
    const depression = Math.max(0, 1 - Math.abs(x - 90) / 23) * dip * 1.18;
    const y = Math.min(126, surface + depression + (noise(i + 501) - .5) * 2.1);
    return { x, y };
  });
  const point = ({x, y}: {x: number; y: number}) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  const upper = `M${upperPoints.map(point).join("L")}V126H20Z`;

  // The grains form a widening angle-of-repose mound, then the whole sand bed rises.
  const spread = Math.min(77, 83 * Math.sqrt(p));
  // Sand rests on the inside face of the glass foot seated in the wooden base.
  const floor = 220;
  const bed = floor - Math.max(0, p - 0.16) * 51;
  const apex = bed - (6 + 16 * Math.min(1, p / 0.25)) * Math.min(1, Math.sqrt(p) * 4);
  const pilePoints = (fraction: number) => {
    const width = Math.min(77, 83 * Math.sqrt(fraction));
    const base = floor - Math.max(0, fraction - 0.16) * 51;
    const tip = base - (6 + 16 * Math.min(1, fraction / 0.25)) * Math.min(1, Math.sqrt(fraction) * 4);
    return Array.from({ length: 51 }, (_, i) => {
      const t = i / 50, x = 90 - width + 2 * width * t;
      const slope = Math.abs(t - .5) * 2;
      const y = Math.min(floor, tip + (base - tip) * slope + (noise(i + 801) - .5) * 2.1 * Math.min(1, fraction * 15));
      return {x, y};
    });
  };
  const lowerPoints = pilePoints(p);
  const lower = `M${90 - spread} 226L${lowerPoints.map(point).join("L")}V226Z`;
  // At 180° the old pile is still attached to the same cap. Its outline
  // continuously falls and redistributes into the upper reservoir, with no swap.
  const settling = !controlled && phase === "settling";
  const lerp = (a: number, b: number) => a + (b - a) * settle;
  const inverted = settling ? pilePoints(1).reverse().map(({x,y}) => ({x:180-x,y:252-y})) : [];
  const settlingUpper = settling ? `M${upperPoints.map((target,i) => point({x:lerp(inverted[i].x,target.x),y:lerp(26,target.y)})).join("L")}L${upperPoints.map((target,i) => point({x:lerp(inverted[i].x,target.x),y:lerp(inverted[i].y,126)})).reverse().join("L")}Z` : upper;
  const angle = controlled ? 0 : turns * 180 + (phase === "turning" ? 180 : 0);

  const url = (name: string) => `url(#${id}-${name})`;
  const grains = Array.from({ length: 32 }, (_, i) => i / 32);
  const caption = phase === "ready" ? "Start" : phase === "running" ? "Pause" : phase === "paused" ? "Resume" : phase === "done" ? "Turn over" : "Turning…";
  return (
    <div ref={root} className="hg-loader" data-state={controlled ? (p === 1 ? "done" : "running") : phase} data-controlled={controlled || undefined}>
      <div className="hg-stage" aria-hidden="true">
        <div className="hg-shadow" />
        <svg className="hg-body" style={{ transform: `rotate(${angle}deg)` }} viewBox="0 0 180 252" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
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
              <stop stopColor="#e4bb7c"/>
              <stop offset=".32" stopColor="#dca769"/>
              <stop offset=".77" stopColor="#c89453"/>
              <stop offset="1" stopColor="#bc8045"/>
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
            <SandPattern id={`${id}-texture`}/>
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
            <g id={`${id}-seat`}>
              <use href={`#${id}-cap`} transform="translate(0 214)"/>
              <ellipse cx="90" cy="225.8" rx="52" ry="6.5" fill="#39291e" opacity=".8"/>
              <ellipse cx="90" cy="225.2" rx="49.4" ry="5.1" fill="#ad8a60" stroke="#e0bd84" strokeWidth=".75"/>
              <ellipse cx="90" cy="224" rx="47" ry="5.35" fill="#b0c5c7" fillOpacity=".57" stroke="#667e80" strokeOpacity=".64" strokeWidth=".9"/>
            </g>
            <g id={`${id}-flange`}>
              <path d="M43 223.8C43 228.5 64 230.5 90 230.5S137 228.5 137 223.8" fill="none" stroke="#647b7e" strokeOpacity=".7" strokeWidth="1.2" strokeLinecap="round"/>
              <path d="M45 223.8C57 227.8 75 228.7 90 228.7S123 227.8 135 223.8" fill="none" stroke="#e9f8f8" strokeOpacity=".83" strokeWidth="1.15" strokeLinecap="round"/>
            </g>
          </defs>
          <g className="hg-turn">
            {/* Draw the bottom cap behind the vessel: its top face supports the glass,
                rather than masking the bulb like a floating disk in front of it. */}
            <use href={`#${id}-seat`}/>
            <use href={`#${id}-seat`} transform="rotate(180 90 126)"/>
            <path d={glass} fill={url("glass")} stroke={url("edge")} strokeWidth="2"/>
            <path d={chamber} stroke="#5c7c88" strokeWidth=".66" opacity=".36"/>
            <g clipPath={url("inside")}>
              <ellipse cx="90" cy={floor-.4} rx="47" ry="3.2" fill="#69848b" fillOpacity=".12" stroke="#edf7f9" strokeOpacity=".52" strokeWidth=".75"/>
              <ellipse cx="90" cy={252-floor+.4} rx="47" ry="3.2" fill="#69848b" fillOpacity=".12" stroke="#edf7f9" strokeOpacity=".52" strokeWidth=".75"/>
              {/* Keep the physical shell rotated; only swap the sand coordinate system. */}
              <g className="hg-sand" transform={turns % 2 && !controlled ? "rotate(180 90 126)" : undefined}>
              {/* Each bowl has its own physically bounded reservoir. */}
              {p < 0.999 && <g>
                <path d={settlingUpper} fill={url("sand")}/>
                <path d={settlingUpper} fill={url("texture")}/>
              </g>}
              {p > 0.0001 && <g>
                <ellipse cx="90" cy={floor-.25} rx={Math.min(49, spread * .92)} ry={Math.min(2.6, 1 + p * 5)} fill="#80522b" opacity=".4"/>
                <path d={lower} fill={url("sand")}/>
                <path d={lower} fill={url("texture")}/>
              </g>}
              {flowing && p < 1 && <g opacity={Math.min(1, (1 - p) * 9)}>
                {/* Separate falling particles, not a continuous liquid stroke. */}
                {grains.map((offset, i) => {
                  const t = reduced ? offset : (p * time / 540 + offset) % 1;
                  const cy = 126 + (Math.max(130, apex + 2) - 126) * (0.22 * t + 0.78 * t * t);
                  const cx = 90 + (noise(i + 230) - .5) * (2.25 + Math.pow(t, 4) * 4.2) + Math.sin(i * 2.31 + t * 4) * .38;
                  return <ellipse key={i} cx={cx} cy={cy} rx={i % 5 === 0 ? ".92" : ".58"} ry={i % 3 === 0 ? ".85" : ".52"} fill={grainTone[i % grainTone.length]} opacity={.75 + noise(i + 660) * .25}/>;
                })}
              </g>}
              </g>
              {/* Curved reflections belong to the glass only; the sand stays matte and granular. */}
              <path d="M47 37C37 53 41 71 48 85S69 103 83 116M47 215C37 199 41 181 48 167S69 149 83 136" stroke="#f7ffff" strokeWidth="4.4" strokeLinecap="round" opacity=".53"/>
              <path d="M54 36C47 49 47 60 51 70M54 216C47 203 47 192 51 182" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity=".79"/>
              <path d="M134 37C144 53 140 74 130 89S108 110 98 119M134 215C144 199 140 178 130 163S108 142 98 133" stroke="#7194a3" strokeWidth="2.2" strokeLinecap="round" opacity=".24"/>
              <path d="M138 42C144 55 140 72 135 81M138 210C144 197 140 180 135 171" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" opacity=".51"/>
            </g>
            {/* Both ends have the same seated glass flange, preserving the
                lower glass flange when the shell turns through 180 degrees. */}
            <use href={`#${id}-flange`}/>
            <use href={`#${id}-flange`} transform="rotate(180 90 126)"/>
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
