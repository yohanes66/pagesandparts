import { useId, useState, type CSSProperties } from "react";
import "./hero-select.css";

type Hero = { name: string; role: string; image: string; color: string; /** From 0 to 100. Every hero has the same names in the same order. */ stats: Record<string, number> };
type Props = {
  label: string;
  heroes: Hero[];
  start?: number;
  onSelect?: (index: number) => void;
  /** In ms. */
  duration?: number;
  /** Wait between two bars, in ms. */
  stagger?: number;
};

export function HeroSelect({ label, heroes, start = 0, onSelect, duration = 520, stagger = 60 }: Props) {
  const [on, setOn] = useState(start);
  const hero = heroes[on];
  const name = useId();
  return (
    <fieldset className="heroes" style={{ "--hero-ms": `${duration}ms`, "--hero": hero.color } as CSSProperties}>
      <legend className="heroes-sr">{label}</legend>
      <div className="heroes-stage" aria-hidden="true">
        {/* All of them stand in one row. The ones that are not chosen wait outside, on their own side. */}
        {heroes.map((h, i) => <img key={h.name} src={h.image} alt="" draggable={false} style={{ "--side": Math.sign(i - on) } as CSSProperties} />)}
      </div>
      <div className="heroes-info">
        <span className="heroes-name" key={on}><b>{hero.name}</b><small>{hero.role}</small></span>
        <dl>
          {Object.entries(hero.stats).map(([stat, value], i) => (
            <div key={stat} style={{ "--share": value / 100, "--late": `${i * stagger}ms` } as CSSProperties}><dt>{stat}</dt><dd><i /><span className="heroes-sr">{value}</span></dd></div>
          ))}
        </dl>
        <div className="heroes-pick">
          {heroes.map((h, i) => (
            <label key={h.name} style={{ "--own": h.color } as CSSProperties}>
              <input type="radio" name={name} aria-label={`${h.name}, ${h.role}`} checked={i === on} onChange={() => { setOn(i); onSelect?.(i); }} />
              <img src={h.image} alt="" draggable={false} />
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
