// What more than one demo uses. Each demo itself is a file in ./demos, named after its slug.
import { useEffect, useState, type ReactNode, type ButtonHTMLAttributes, type CSSProperties } from "react";
import type { Hands } from "./Demo";

const photos = import.meta.glob<{ src: string }>("../assets/photos/*.webp", { eager: true, import: "default" });
export const photo = (name: string) => photos[`../assets/photos/${name}.webp`].src;

const sprites = import.meta.glob<{ src: string }>("../assets/game/*.webp", { eager: true, import: "default" });
export const art = (name: string) => sprites[`../assets/game/${name}.webp`].src;

export type Control = { label: string; min: number; max: number; step: number; value: number; unit: string };

export type Values = Record<string, number>;

export type Demo = {
  tag: string;
  /** Props that are not sliders, exactly as they should appear in the copied code. */
  fixed: string[];
  controls: Record<string, Control>;
  /** cubic-bezier of the main movement, drawn as a curve. */
  easing?: [number, number, number, number];
  /** Width and height in em. The page scales the part to fit from this. */
  size: [number, number];
  /** One round of the part playing itself. */
  auto?: (h: Hands, values: Values) => Promise<void>;
  render: (values: Values, auto: boolean, gallery?: boolean) => ReactNode;
};

export const control = (label: string, min: number, max: number, step: number, value: number, unit: string): Control => ({ label, min, max, step, value, unit });
export const usd = (v: number) => `$${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export const places = [
  { photo: photo("rooftop"), title: "Kaia rooftop", text: "Seminyak, open until 1 am" },
  { photo: photo("bathroom"), title: "The garden suite", text: "Stone, teak and morning light" },
  { photo: photo("lounge"), title: "Lobby lounge", text: "Good chairs, better coffee" },
  { photo: photo("corridor"), title: "West corridor", text: "Shade all afternoon" },
];

export const icon = (d: string) => <svg viewBox="0 0 24 24"><path d={d} /></svg>;

/** WebKit may lay out a newly revealed preview before measuring its text.
 * Reserve a conservative label-width fallback in em, rather than let the
 * text action collapse to its vertical size. The fixed demo labels reserve
 * enough space without relying on intrinsic flex sizing. */
export function DemoButton({children,style,...props}:ButtonHTMLAttributes<HTMLButtonElement> & {children:string}) {
  const width=Array.from(children).reduce((n,c)=>n+(
    /[ ilI!.:,'|]/.test(c) ? .28 : /[tfjr]/.test(c) ? .36 : /[mwMW]/.test(c) ? .85 : /[A-Z0-9]/.test(c) ? .66 : .55
  ),.5);
  return <button {...props} type="button" className="demo-btn" style={{...style,"--demo-label-text":`${width.toFixed(2)}em`} as CSSProperties}><span>{children}</span></button>;
}

/* Parts that are driven by a prop need something to change it. */
export const Next = <T,>({ list, label, children }: { list: T[]; label: string; children: (item: T, i: number) => ReactNode }) => {
  const [i, set] = useState(0);
  return <div className="demo-col">{children(list[i % list.length], i)}<DemoButton onClick={() => set(i + 1)}>{label}</DemoButton></div>;
};
// A small seeded random, so the server and the browser draw the same thing.

export const dice = (seed: number) => { seed *= 48271; return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; };
export const count = (v: number) => v.toLocaleString("en-US");
export const rare = { common: "#c3e0ff", rare: "#9be8c4", epic: "#c9bcff", legend: "#ffc53d" };

/** Counts up from 0 to `end` in steps, and starts over when `run` changes. */
export const useTicks = (end: number, every: number, run: unknown) => {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    setTick(0);
    const timer = setInterval(() => setTick((n) => { if (n >= end) clearInterval(timer); return Math.min(end, n + 1); }), every);
    return () => clearInterval(timer);
  }, [end, every, run]);
  return tick;
};

/* A small robot with seven poses. The demos call it Pip. */
const pip = (pose: string) => art(`bot-${pose}`);
export const poses = { idle: pip("idle"), blink: pip("blink"), think: pip("think"), talk: pip("talk"), happy: pip("happy"), oops: pip("oops"), sleep: pip("sleep") };
