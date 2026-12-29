import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./swap-card.css";

type Token = { symbol: string; name: string; logo: ReactNode; price: number };
type Props = {
  /** What you pay first, then what you get. Prices share one currency. */
  tokens: [Token, Token];
  start?: number;
  /** How long the two sides take to trade places, in ms. */
  duration?: number;
  /** How far they swing out to pass each other, in em. */
  swing?: number;
};

const show = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: n < 10 ? 4 : 2 });

export function SwapCard({ tokens, start = 1, duration = 620, swing = 1.6 }: Props) {
  const [top, setTop] = useState(0);
  // Only the amount that was typed is stored. The other one follows from the prices.
  const [typed, setTyped] = useState({ at: 0, text: String(start) });
  const [turns, setTurns] = useState(0);
  const sides = useRef<(HTMLDivElement | null)[]>([]);

  const worth = (Number(typed.text.replaceAll(",", "")) || 0) * tokens[typed.at].price;
  const amount = (i: number) => (i === typed.at ? typed.text : show(worth / tokens[i].price));

  const flip = () => {
    setTop(1 - top);
    setTurns(turns + 1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sides.current.forEach((side, i) => {
      const up = i !== top;
      side?.animate({ transform: ["none", `translateX(${up ? swing : -swing}em) scale(${up ? 1.03 : 0.94})`, "none"] }, { duration, easing: "ease-in-out" });
    });
  };

  return (
    <div className="swap" style={{ "--swap-ms": `${duration}ms`, "--turns": turns } as CSSProperties}>
      {tokens.map((token, i) => (
        <div className="swap-side" key={token.symbol} ref={(el) => { sides.current[i] = el; }} data-top={i === top || undefined}>
          <label>
            <span className="swap-label" key={String(i === top)}>{i === top ? "You pay" : "You get"}</span>
            <input
              inputMode="decimal"
              value={amount(i)}
              readOnly={i !== top}
              aria-label={`${i === top ? "You pay" : "You get"}, ${token.name}`}
              onChange={(e) => /^[\d,]*\.?\d{0,8}$/.test(e.target.value) && setTyped({ at: i, text: e.target.value })}
            />
          </label>
          <span className="swap-token"><i aria-hidden="true">{token.logo}</i>{token.symbol}</span>
        </div>
      ))}
      <button type="button" className="swap-flip" onClick={flip} aria-label="Swap the two sides">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M4 15l4 4 4-4M16 19V5M12 9l4-4 4 4" /></svg>
      </button>
      <p>1 {tokens[top].symbol} = {show(tokens[top].price / tokens[1 - top].price)} {tokens[1 - top].symbol}</p>
    </div>
  );
}
