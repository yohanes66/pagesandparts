import { useEffect, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import "./ability-bar.css";

type Ability = {
  name: string;
  /** The key that uses it while the bar has focus. */
  hotkey: string;
  icon: ReactNode;
  color: string;
  /** Time until it can be used again, in ms. */
  cooldown: number;
};
type Props = {
  label: string;
  items: Ability[];
  onUse?: (name: string) => void;
  /** Runs all cooldowns faster or slower. */
  pace?: number;
  /** How far a button jumps when it is ready again. */
  pop?: number;
};

export function AbilityBar({ label, items, onUse, pace = 1, pop = 1.2 }: Props) {
  const press = (e: KeyboardEvent<HTMLElement>) => {
    const i = items.findIndex((item) => item.hotkey.toLowerCase() === e.key.toLowerCase());
    if (i < 0 || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    e.currentTarget.querySelectorAll<HTMLElement>("button")[i].click();
  };
  return (
    <div className="skills" role="group" aria-label={label} onKeyDown={press} style={{ "--pop": pop } as CSSProperties}>
      {items.map((item) => <Skill key={item.name} {...item} cooldown={item.cooldown / pace} onUse={() => onUse?.(item.name)} />)}
    </div>
  );
}

function Skill({ name, hotkey, icon, color, cooldown, onUse }: Ability & { onUse: () => void }) {
  const [run, setRun] = useState({ wait: 0, turn: 0 });
  const [left, setLeft] = useState(0);
  const [no, setNo] = useState(0);
  const busy = left > 0;

  useEffect(() => {
    if (!run.turn) return;
    const end = performance.now() + run.wait;
    const timer = setInterval(() => {
      const rest = Math.max(0, end - performance.now());
      setLeft(rest);
      if (!rest) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [run]);

  const use = () => {
    if (busy) return setNo(no + 1);
    setRun({ wait: cooldown, turn: run.turn + 1 });
    setLeft(cooldown);
    setNo(0);
    onUse();
  };

  return (
    <button
      type="button"
      // Stays focusable while it cools down, so the keyboard does not lose its place.
      aria-disabled={busy}
      aria-label={busy ? `${name}, ready in ${Math.ceil(left / 1000)} seconds` : name}
      aria-keyshortcuts={hotkey}
      data-busy={busy || undefined}
      data-ready={(!busy && run.turn > 0) || undefined}
      onClick={use}
      style={{ "--skill": color, "--wait": `${run.wait}ms` } as CSSProperties}
    >
      <span className="skills-face" key={no} data-no={no > 0 || undefined}>
        {icon}
        {busy && <><i className="skills-sweep" /><b>{left > 950 ? Math.ceil(left / 1000) : (left / 1000).toFixed(1)}</b></>}
      </span>
      {run.turn > 0 && <i className="skills-ring" key={run.turn} />}
      <kbd>{hotkey}</kbd>
    </button>
  );
}
