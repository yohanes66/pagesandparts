import { useRef, useState, type CSSProperties } from "react";
import "./word-odds.css";

type Props = {
  /** Every word with what the model could have written, best first, each with its chance from 0 to 100. */
  words: [word: string, chance: number][][];
  /** The reader wants another word. A good moment to ask for a new ending. */
  onPick?: (index: number, word: string) => void;
  /** Words below this chance are marked, in percent. */
  below?: number;
  /** In ms. */
  duration?: number;
};

export function WordOdds({ words, onPick, below = 60, duration = 380 }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [open, setOpen] = useState<number | null>(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const chosen = (i: number) => words[i][picks[i] ?? 0];
  const unsure = words.filter((_, i) => chosen(i)[1] < below).length;

  const show = (i: number, el: HTMLElement) => {
    if (open === i) return setOpen(null);
    const box = root.current!, em = parseFloat(getComputedStyle(box).fontSize);
    // Below the word, but never outside the card.
    setAt({ x: Math.max(1, Math.min(el.offsetLeft / em, box.offsetWidth / em - 15)), y: (el.offsetTop + el.offsetHeight) / em + 0.4 });
    setOpen(i);
  };
  const close = (focus: boolean) => { if (focus && open !== null) root.current!.querySelectorAll<HTMLElement>("p button")[open].focus({ preventScroll: true }); setOpen(null); };

  return (
    <div
      ref={root}
      className="odds"
      style={{ "--odds-ms": `${duration}ms`, "--x": `${at.x}em`, "--y": `${at.y}em` } as CSSProperties}
      onKeyDown={(e) => e.key === "Escape" && close(true)}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(null); }}
    >
      <p>
        {words.map((_, i) => {
          const [word, chance] = chosen(i);
          return (
            <span key={i}>
              <button type="button" aria-expanded={open === i} aria-label={`${word}, ${chance} percent sure`} data-low={chance < below || undefined} data-mine={picks[i] ? true : undefined} style={{ "--chance": chance } as CSSProperties} onClick={(e) => show(i, e.currentTarget)}>
                <span key={word}>{word}</span>
              </button>{" "}
            </span>
          );
        })}
      </p>
      <small className="odds-foot" role="status">{unsure === 1 ? "1 word" : `${unsure} words`} below {below}%</small>
      {open !== null && (
        <ul key={open}>
          {words[open].map(([word, chance], k) => (
            <li key={word} style={{ "--share": chance / 100, "--i": k } as CSSProperties}>
              <button type="button" aria-pressed={(picks[open] ?? 0) === k} onClick={(e) => { setPicks({ ...picks, [open]: k }); onPick?.(open, word); close(document.activeElement === e.currentTarget); }}><i /><b>{word}</b><span>{chance}%</span></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
