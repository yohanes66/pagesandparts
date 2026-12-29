import { useId, useState, type CSSProperties } from "react";
import "./plan-picker.css";

type Props = {
  plans: { name: string; note: string; month: number; year: number }[];
  start?: number;
  format?: (price: number) => string;
  onChoose?: (plan: string, yearly: boolean) => void;
  /** In ms. */
  duration?: number;
  /** 1 lands softly, 2 overshoots a lot. */
  bounce?: number;
};

export function PlanPicker({ plans, start = 1, format = (n) => `$${n}`, onChoose, duration = 420, bounce = 1.25 }: Props) {
  const [yearly, setYearly] = useState(false);
  const [at, setAt] = useState(start);
  const id = useId();
  const price = (p: Props["plans"][number]) => (yearly ? p.year : p.month);
  const saved = Math.max(...plans.map((p) => (p.month ? Math.round((1 - p.year / p.month) * 100) : 0)));

  return (
    <div className="plans" style={{ "--at": at, "--plans-ms": `${duration}ms`, "--plans-ease": `cubic-bezier(0.3, ${bounce}, 0.4, 1)` } as CSSProperties}>
      <div className="plans-term" role="group" aria-label="Billing" data-yearly={yearly || undefined}>
        <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>Monthly</button>
        <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>Yearly <small>−{saved}%</small></button>
      </div>
      <div className="plans-list" role="radiogroup" aria-label="Plan">
        {plans.map((plan, i) => (
          <label key={plan.name}>
            <input type="radio" name={id} checked={i === at} onChange={() => setAt(i)} />
            <span>{plan.name}<small>{plan.note}</small></span>
            {/* The old price leaves through the top while the new one comes up. */}
            <b><span key={price(plan)} data-up={yearly || undefined}>{format(price(plan))}</span><small>/mo</small></b>
          </label>
        ))}
      </div>
      <button type="button" className="plans-go" onClick={() => onChoose?.(plans[at].name, yearly)}>Continue with <span key={at}>{plans[at].name}</span></button>
    </div>
  );
}
