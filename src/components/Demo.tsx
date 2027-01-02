import { Suspense, use, useEffect, useRef, useState, type CSSProperties } from "react";
import type { Demo as Spec } from "./demo-kit";
import "./demos.css";
import { observeGalleryPlayback } from "./gallery-playback";

/** What a demo script can do. Every action is a normal DOM event, so the parts need no demo code of their own. */
export type Hands = {
  /** Whether the script is playing in an inert gallery thumbnail. */
  gallery: boolean;
  wait: (ms: number) => Promise<void>;
  click: (selector: string) => Promise<void>;
  /** Press, wait, release. */
  hold: (selector: string, ms: number) => Promise<void>;
  /** Distances are in em, so a script works at every size. */
  drag: (selector: string, x: number, y: number, ms?: number) => Promise<void>;
  /** Move over an element through points given from 0 to 1, then leave unless told to stay. */
  hover: (selector: string, points: [number, number][], ms: number, stay?: boolean) => Promise<void>;
  leave: (selector: string) => void;
  /** Move a range input. */
  slide: (selector: string, to: number, ms?: number) => Promise<void>;
  /** Types letter by letter, or sets the whole text at once with `whole`. */
  type: (selector: string, text: string, whole?: boolean) => Promise<void>;
  restart: () => void;
};

const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);

// One small file per demo, so a page only loads the ones you get to see.
const files = import.meta.glob<Spec>("./demos/*.tsx", { import: "demo" });
const loading: Record<string, Promise<Spec>> = {};
const load = (slug: string) => {
  const file = files[`./demos/${slug}.tsx`]();
  // After a new release the old file can be gone. Waiting forever leaves the part from the server in its place.
  return import.meta.env.SSR ? file : file.catch(() => new Promise<Spec>(() => {}));
};
/** Needs a <Suspense> above it. */
export const useDemo = (slug: string) => use((loading[slug] ??= load(slug)));
export const defaults = (demo: Spec) => Object.fromEntries(Object.entries(demo.controls).map(([k, c]) => [k, c.value]));

type Props = { slug: string; values?: Record<string, number>; auto?: boolean; gallery?: boolean };

/** Shows one part at the size of its container. With `auto` it plays itself until someone takes over. */
export const Demo = (props: Props) => <Suspense><Stage {...props} /></Suspense>;

function Stage({ slug, values, auto, gallery }: Props) {
  const demo = useDemo(slug);
  const now = values ?? defaults(demo);
  const currentValues = useRef(now);
  currentValues.current = now;
  const root = useRef<HTMLDivElement>(null);
  const cursor = useRef<SVGSVGElement>(null);
  const [run, setRun] = useState(0);
  const [taken, setTaken] = useState(false);
  const takenRef = useRef(false);
  const [galleryPlaying, setGalleryPlaying] = useState(false);
  const playing = !!auto && (!gallery || galleryPlaying);
  useEffect(() => {
    if (!gallery || !root.current) return;
    return observeGalleryPlayback(root.current,setGalleryPlaying);
  },[gallery]);

  useEffect(() => {
    const el = root.current!;
    if (!playing || taken || !demo.auto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let turn = 0; // Goes up on every start and stop, which ends the script that is running.
    let release = () => {};

    const play = async () => {
      const mine = ++turn;
      const stopped = () => mine !== turn;
      const pause = (ms: number) => new Promise<void>((done, stop) => setTimeout(() => (stopped() ? stop() : done()), ms));
      const tween = (ms: number, step: (p: number) => void) =>
        new Promise<void>((done, stop) => {
          const start = performance.now();
          requestAnimationFrame(function frame(t) {
            if (stopped()) return stop();
            const p = Math.min(1, Math.max(0, (t - start) / ms));
            step(p);
            if (p < 1) requestAnimationFrame(frame);
            else done();
          });
        });
      const find = (selector: string) => el.querySelector<HTMLElement>(selector)!;
      const center = (target: Element) => {
        const box = target.getBoundingClientRect();
        return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
      };
      const point = (x: number, y: number, ms = 0) => {
        const box = el.getBoundingClientRect();
        Object.assign(cursor.current!.style, { opacity: "1", transition: ms ? `translate ${ms}ms cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s` : "none", translate: `${x - box.x}px ${y - box.y}px` });
      };
      const send = (target: Element, type: string, x = 0, y = 0) =>
        target.dispatchEvent(new PointerEvent(type, {
          bubbles: true, cancelable: true, clientX: x, clientY: y,
          // Never collide with a real mouse or touch pointer during takeover.
          pointerId: 0x7ffffffe, pointerType: "mouse", isPrimary: true,
          button: type === "pointerdown" || type === "pointerup" ? 0 : -1,
          buttons: type === "pointerdown" || type === "pointermove" ? 1 : 0,
        }));
      const aim = async (target: Element) => {
        // Off centre, so the cursor does not cover the label.
        const { x, y, box } = center(target);
        point(x + Math.min(box.width * 0.26, 60), y + box.height * 0.16, 420);
        await pause(460);
        cursor.current!.animate({ scale: [1, 0.8, 1] }, 220);
        return { x, y };
      };

      const hands: Hands = {
        gallery: !!gallery,
        wait: pause,
        click: async (s) => {
          await aim(find(s));
          find(s).click();
        },
        hold: async (s, ms) => {
          const { x, y } = await aim(find(s));
          const target = find(s);
          release = () => send(target, "pointerup");
          send(target, "pointerdown", x, y);
          await pause(ms);
          send(target, "pointerup", x, y);
          release = () => {};
        },
        drag: async (s, dx, dy, ms = 600) => {
          const { x, y } = await aim(find(s));
          const target = find(s);
          const em = parseFloat(getComputedStyle(el).fontSize);
          // A made-up pointer cannot be captured, so capture does nothing while the script drags.
          const parents: HTMLElement[] = [];
          for (let p: HTMLElement | null = target; p && p !== el; p = p.parentElement) parents.push(p);
          for (const p of parents) p.setPointerCapture = () => {};
          release = () => {
            send(target, "pointercancel");
            for (const p of parents) delete (p as Partial<HTMLElement>).setPointerCapture;
            release = () => {};
          };
          send(target, "pointerdown", x, y);
          await tween(ms, (p) => {
            const [a, b] = [x + dx * em * ease(p), y + dy * em * ease(p)];
            point(a, b);
            send(target, "pointermove", a, b);
          });
          send(target, "pointerup", x + dx * em, y + dy * em);
          for (const p of parents) delete (p as Partial<HTMLElement>).setPointerCapture;
          release = () => {};
        },
        hover: async (s, points, ms, stay) => {
          const target = find(s);
          const { box } = center(target);
          const at = (p: [number, number]) => [box.x + p[0] * box.width, box.y + p[1] * box.height] as const;
          point(...at(points[0]), 420);
          await pause(440);
          send(target, "pointerover", ...at(points[0]));
          release = () => send(target, "pointerout");
          await tween(ms, (p) => {
            const far = p * (points.length - 1);
            const i = Math.min(points.length - 2, Math.floor(far));
            const [a, b] = [at(points[i]), at(points[i + 1])];
            const k = ease(far - i);
            const [x, y] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
            point(x, y);
            send(target, "pointermove", x, y);
          });
          if (!stay) hands.leave(s);
        },
        leave: (s) => {
          send(find(s), "pointerout");
          release = () => {};
        },
        slide: async (s, to, ms = 700) => {
          const input = find(s) as HTMLInputElement;
          const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
          const from = +input.value;
          const box = input.getBoundingClientRect();
          const x = (v: number) => box.x + ((v - +input.min) / (+input.max - +input.min)) * box.width;
          point(x(from), box.y + box.height / 2, 420);
          await pause(440);
          await tween(ms, (p) => {
            const v = from + (to - from) * ease(p);
            set.call(input, String(v));
            input.dispatchEvent(new Event("input", { bubbles: true }));
            point(x(v), box.y + box.height / 2);
          });
        },
        type: async (s, text, whole) => {
          cursor.current!.style.opacity = "0";
          const input = find(s) as HTMLInputElement;
          // The prototype of the element itself, because a textarea has its own setter.
          const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value")!.set!;
          for (let i = whole ? text.length : 1; i <= text.length; i++) {
            set.call(input, text.slice(0, i));
            input.dispatchEvent(new Event("input", { bubbles: true }));
            await pause(260);
          }
        },
        restart: () => setRun((n) => n + 1),
      };

      try {
        await pause(700);
        while (true) await demo.auto!(hands, currentValues.current);
      } catch (error) {
        // Stopping rejects with nothing. Anything else is a real mistake in a script.
        if (error) throw error;
      }
    };
    const stop = () => {
      turn++;
      release();
      release = () => {}; // Once is enough: a second time would undo what the visitor does next.
      if (cursor.current) cursor.current.style.opacity = "0";
    };

    const seen = new IntersectionObserver(([entry]) => {
      stop();
      if (entry.isIntersecting) play();
    }, { threshold: gallery ? 0 : 0.4 });
    seen.observe(el);

    const take = (e: Event) => {
      if (!e.isTrusted || takenRef.current) return;
      takenRef.current = true;
      stop();
      // The original trusted event continues down to the component. Do not
      // manufacture a second pointerover or cancel a real contact.
      setTaken(true);
    };
    const kinds = ["pointerover", "pointerdown", "touchstart", "mousedown", "click", "keydown"];
    for (const kind of kinds) el.addEventListener(kind, take, true);
    return () => {
      seen.disconnect();
      stop();
      for (const kind of kinds) el.removeEventListener(kind, take, true);
    };
  }, [playing, taken, demo, gallery]);

  // On screen now, so the pictures that are still hidden (another pose, the next slide) should be ready too.
  useEffect(() => root.current!.querySelectorAll<HTMLImageElement>("img[loading]").forEach((img) => { img.loading = "eager"; }), []);

  const [w, h] = demo.size;
  return (
    <div className="fit">
      <div className="part" data-gallery-playing={gallery ? String(playing) : undefined} ref={root} style={{ "--w": w, "--h": h } as CSSProperties}>
        <div key={run} className="part-inner">{demo.render(now, playing && !taken, !!gallery)}</div>
        {auto && <svg className="part-cursor" ref={cursor} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8.2-6.3 1.6L9.4 19z" /></svg>}
      </div>
    </div>
  );
}
