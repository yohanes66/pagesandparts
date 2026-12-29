import { useState, type CSSProperties } from "react";
import "./amount-keypad.css";

type Props = {
  balance: number;
  currency?: string;
  onChange?: (amount: number) => void;
  /** How far a new digit drops in, in em of the amount. */
  drop?: number;
  /** How hard it shakes when a key is refused, in em. */
  shake?: number;
};

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"];

export function AmountKeypad({ balance, currency = "$", onChange, drop = 0.5, shake = 0.5 }: Props) {
  const [text, setText] = useState("");
  const [refused, setRefused] = useState(0);
  const [pressed, setPressed] = useState("");
  const amount = Number(text) || 0;
  const over = amount > balance;

  const press = (key: string) => {
    const next = key === "back" ? text.slice(0, -1) : key === "." && !text ? "0." : text === "0" && key !== "." ? key : text + key;
    // At most six digits, one dot and two decimals.
    if (!/^(\d{1,6}(\.\d{0,2})?)?$/.test(next) || next === text) return setRefused(refused + 1);
    if (Number(next) > balance && !over) setRefused(refused + 1);
    setText(next);
    onChange?.(Number(next) || 0);
  };

  const [whole, cents] = text.split(".");
  const grouped = (whole || "0").replace(/\B(?=(\d{3})+$)/g, ",") + (cents === undefined ? "" : `.${cents}`);

  return (
    <div
      className="keypad"
      style={{ "--drop": `${-drop}em`, "--shake": `${shake}em`, "--long": Math.max(0, grouped.length - 5), "--used": Math.min(1, amount / balance) } as CSSProperties}
      data-over={over || undefined}
      onKeyDown={(e) => {
        const key = e.key === "Backspace" ? "back" : e.key;
        if (!keys.includes(key) || e.metaKey || e.ctrlKey) return;
        press(key);
        setPressed(key);
      }}
      onKeyUp={() => setPressed("")}
    >
      <output aria-label={`${currency}${grouped}`}>
        <span className="keypad-amount" key={refused} data-refused={refused > 0 || undefined} aria-hidden="true">
          <span>{currency}</span>
          {[...grouped].map((char, i) => <span key={`${i}-${char}`} data-empty={!text || undefined}>{char}</span>)}
        </span>
      </output>
      <p><span role="status">{over ? "More than you have" : "Available"}</span><b>{currency}{balance.toLocaleString("en-US")}</b></p>
      <div className="keypad-keys">
        {keys.map((key) => (
          <button type="button" key={key} data-pressed={pressed === key || undefined} aria-label={key === "back" ? "Delete" : key === "." ? "Decimal point" : undefined} onClick={() => press(key)}>
            {key === "back" ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11v14H9l-6-7zM12 9.5l5 5M17 9.5l-5 5" /></svg> : key}
          </button>
        ))}
      </div>
    </div>
  );
}
