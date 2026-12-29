import { useEffect, useState } from "react";
import "./scramble-text.css";

type Props = {
  text: string;
  /** Time until the last letter settles, in ms. */
  duration?: number;
  /** Letters it shuffles through. */
  glyphs?: string;
};

export function ScrambleText({ text, duration = 900, glyphs = "ABCDEFGHJKLMNPRSTUVXYZ0123456789#%&/+" }: Props) {
  const [done, setDone] = useState(text.length);
  const [, tick] = useState(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setDone(text.length);
    const start = performance.now();
    setDone(0);
    const timer = setInterval(() => {
      const settled = Math.floor(((performance.now() - start) / duration) * text.length);
      setDone(settled);
      tick((n) => n + 1);
      if (settled >= text.length) clearInterval(timer);
    }, 40);
    return () => clearInterval(timer);
  }, [text, duration]);

  return (
    <span className="scramble">
      <span className="scramble-sr">{text}</span>
      <span aria-hidden="true">
        {[...text].map((char, i) => {
          const wait = i >= done && char !== " ";
          return <span key={i} data-wait={wait || undefined}>{wait ? glyphs[Math.floor(Math.random() * glyphs.length)] : char}</span>;
        })}
      </span>
    </span>
  );
}
