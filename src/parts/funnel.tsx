import { useState, type CSSProperties } from "react";
import "./funnel.css";

type Props = {
  label: string;
  /** From the widest step to the narrowest. */
  steps: { name: string; value: number }[];
  format?: (value: number) => string;
  /** How long the shape takes to change, in ms. */
  duration?: number;
  /** 0 goes down in straight lines, 1 in soft shoulders. */
  curve?: number;
};

const colors = ["#2b3bff", "#5866ff", "#8d97ff", "#bcc3ff", "#dfe2ff"];

export function Funnel({ label, steps, format = String, duration = 700, curve = 0.6 }: Props) {
  const [at, setAt] = useState<number | null>(null);
  const top = steps[0].value;
  const tall = (i: number) => Math.max(4, ((steps[i] ?? steps[steps.length - 1]).value / top) * 100);
  const shape = (i: number) => {
    // Each step starts at its own height and ends at the height of the next one.
    const [a, b, k] = [tall(i) / 2, tall(i + 1) / 2, 50 + curve * 50];
    return `M0 ${50 - a}C${k} ${50 - a} ${100 - k} ${50 - b} 100 ${50 - b}L100 ${50 + b}C${100 - k} ${50 + b} ${k} ${50 + a} 0 ${50 + a}Z`;
  };
  const from = at ? steps[at - 1] : steps[0], to = at === null ? steps[steps.length - 1] : steps[at];
  const kept = `${((to.value / from.value) * 100).toFixed(at === 0 ? 0 : 1)}%`;

  return (
    <div className="funnel" style={{ "--funnel-ms": `${duration}ms` } as CSSProperties}>
      <div className="funnel-head">
        <span>{at === null ? label : at === 0 ? steps[0].name : `${from.name} to ${to.name.toLowerCase()}`}<b>{kept}</b></span>
        <span className="funnel-lost" key={at}>{at === 0 ? "Everyone starts here" : `${format(from.value - to.value)} left`}</span>
      </div>
      <ol onPointerLeave={() => setAt(null)}>
        {steps.map((step, i) => (
          <li key={step.name} data-dim={(at !== null && at !== i) || undefined}>
            <button type="button" aria-label={`${step.name}, ${format(step.value)}`} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)}>
              {/* Where CSS can animate a path it does, elsewhere the attribute simply changes. */}
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={shape(i)} fill={colors[Math.min(i, colors.length - 1)]} style={{ d: `path("${shape(i)}")` } as CSSProperties} /></svg>
              <b>{format(step.value)}</b>{step.name}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
