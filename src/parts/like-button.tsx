import { useState, type CSSProperties } from "react";
import "./like-button.css";

type Props = {
  count: number;
  /** Pieces that fly out. */
  pieces?: number;
  /** How far they go, in em. */
  spread?: number;
  onChange?: (liked: boolean) => void;
};

const colors = ["#ff7a59", "#ffc53d", "#2b3bff", "#ff4f8b", "#9be8c4"];

export function LikeButton({ count, pieces = 14, spread = 3.4, onChange }: Props) {
  const [liked, setLiked] = useState(false);

  return (
    <button
      type="button"
      className="like"
      aria-pressed={liked}
      aria-label={`Like, ${count + Number(liked)}`}
      onClick={() => {
        setLiked(!liked);
        onChange?.(!liked);
      }}
    >
      <span className="like-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M12 20.5S3.5 15.4 3.5 9.2A4.6 4.6 0 0112 6.6a4.6 4.6 0 018.5 2.6c0 6.2-8.5 11.3-8.5 11.3z" /></svg>
        {liked && Array.from({ length: pieces }, (_, i) => (
          <i
            key={i}
            style={{
              "--turn": `${(i / pieces) * 360}deg`,
              // Every other piece is smaller and stops earlier, so the burst has two rings.
              "--far": `${spread * (i % 2 ? 0.68 : 1)}em`,
              "--dot": i % 2 ? "0.26em" : "0.42em",
              background: colors[i % colors.length],
            } as CSSProperties}
          />
        ))}
      </span>
      <span className="like-count" aria-hidden="true" data-liked={liked || undefined}>
        <span>{count.toLocaleString("en-US")}</span>
        <span>{(count + 1).toLocaleString("en-US")}</span>
      </span>
    </button>
  );
}
