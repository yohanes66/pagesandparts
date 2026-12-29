import { useState, type CSSProperties } from "react";
import "./before-after.css";

type Props = {
  before: string;
  after: string;
  /** What the photos show, used for the alt text and the slider label. */
  name: string;
  /** Where the divider starts, in percent from the left. */
  start?: number;
  /** Size of the round handle in em. */
  handle?: number;
  labels?: boolean;
  onChange?: (percent: number) => void;
};

export function BeforeAfter({ before, after, name, start = 42, handle = 3.2, labels = true, onChange }: Props) {
  const [value, setValue] = useState(start);

  return (
    <div className="before-after" style={{ "--ba-at": `${value}%`, "--ba-handle": `${handle}em` } as CSSProperties}>
      <img src={after} alt={`${name}, after`} draggable={false} />
      <img src={before} alt={`${name}, before`} draggable={false} className="before-after-top" />
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => {
          setValue(+e.target.value);
          onChange?.(+e.target.value);
        }}
        aria-label={`Compare ${name} before and after`}
        aria-valuetext={`${value}% before`}
      />
      <span className="before-after-line" />
      <svg className="before-after-handle" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
      </svg>
      {labels && (
        <>
          <span className="before-after-label" data-off={value < 12 || undefined}>Before</span>
          <span className="before-after-label" data-off={value > 88 || undefined}>After</span>
        </>
      )}
    </div>
  );
}
