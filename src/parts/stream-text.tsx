import type { CSSProperties } from "react";
import "./stream-text.css";

type Props = {
  text: string;
  /** Time between words, in ms. */
  pace?: number;
  /** How soft a word arrives, in px of blur. */
  blur?: number;
  onDone?: () => void;
};

/** The whole text is in the page from the start and only its look is delayed, so screen readers get it at once. */
export function StreamText({ text, pace = 55, blur = 8, onDone }: Props) {
  const words = text.split(" ");
  return (
    <p className="stream" key={text} style={{ "--stream-pace": `${pace}ms`, "--stream-blur": `${blur}px` } as CSSProperties}>
      {words.map((word, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties} onAnimationEnd={i === words.length - 1 ? onDone : undefined}>{word} </span>
      ))}
    </p>
  );
}
