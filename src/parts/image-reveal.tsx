import { useId, type CSSProperties } from "react";
import "./image-reveal.css";

type Props = {
  src: string;
  /** What is in the picture. */
  alt: string;
  /** From 0 to 1. */
  progress: number;
  /** Squares from left to right. */
  columns?: number;
  /** Blur of the first sketch, in px. */
  blur?: number;
};

// The picture is 4 by 3.
const W = 400, H = 300;

export function ImageReveal({ src, alt, progress, columns = 12, blur = 18 }: Props) {
  const id = useId();
  const size = W / columns, rows = Math.ceil(H / size), total = columns * rows;
  const done = progress >= 1;
  // The sketch comes first. The sharp squares start when a fifth is done.
  const sharp = Math.max(0, (progress - 0.2) / 0.8) * total;

  return (
    <figure className="reveal" data-done={done || undefined} style={{ "--reveal-blur": `${blur * (1 - progress * 0.6)}px`, "--sketch": Math.min(1, progress * 5) } as CSSProperties}>
      <span className="reveal-dots" aria-hidden="true" />
      <img src={src} alt={done ? alt : ""} className="reveal-sketch" draggable={false} />
      {!done && (
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <clipPath id={id}>
            {Array.from({ length: total }, (_, i) => {
              // A fixed shuffle: every square gets its own turn, spread over the whole picture.
              const turn = (i * 7919 + 13) % total;
              const x = (i % columns) * size, y = Math.floor(i / columns) * size;
              return <rect key={i} x={x} y={y} width={size + 0.5} height={size + 0.5} data-on={turn < sharp || undefined} style={{ transformOrigin: `${x + size / 2}px ${y + size / 2}px` }} />;
            })}
          </clipPath>
          <image href={src} width={W} height={H} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} />
        </svg>
      )}
      <figcaption role="progressbar" aria-label={alt} aria-valuenow={Math.round(progress * 100)} aria-hidden={done}><i />{progress < 0.2 ? "Sketching" : "Adding detail"}<b>{Math.round(progress * 100)}%</b></figcaption>
    </figure>
  );
}
