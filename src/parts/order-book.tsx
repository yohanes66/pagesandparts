import { useState, type CSSProperties } from "react";
import "./order-book.css";

type Order = [price: number, size: number];
type Props = {
  /** Best price first on both sides. */
  asks: Order[];
  bids: Order[];
  unit: string;
  format?: (price: number) => string;
  onPick?: (price: number) => void;
  /** How long the bars take to reach a new size, in ms. */
  duration?: number;
  /** How strongly a changed row lights up, 0 to 1. */
  flash?: number;
};

export function OrderBook({ asks, bids, unit, format = String, onPick, duration = 500, flash = 0.5 }: Props) {
  const [on, setOn] = useState<{ side: "Sell" | "Buy"; at: number } | null>(null);
  const sum = (list: Order[], to = list.length) => list.slice(0, to).reduce((n, [, size]) => n + size, 0);
  const deepest = Math.max(sum(asks), sum(bids));
  const picked = on && (on.side === "Sell" ? asks : bids).slice(0, on.at + 1);
  const total = picked && sum(picked);

  const rows = (list: Order[], side: "Sell" | "Buy") =>
    list.map(([price, size], i) => (
      <li key={i}>
        <button
          type="button"
          data-side={side}
          data-on={(on?.side === side && i <= on.at) || undefined}
          style={{ "--deep": sum(list, i + 1) / deepest } as CSSProperties}
          aria-label={`${side} order, ${size} ${unit} at ${format(price)}`}
          onPointerEnter={() => setOn({ side, at: i })}
          onFocus={() => setOn({ side, at: i })}
          onBlur={() => setOn(null)}
          onClick={() => onPick?.(price)}
        >
          {/* A new key replays the flash, so only rows that changed light up. */}
          <i key={`${price}-${size}`} aria-hidden="true" />
          <span>{format(price)}</span><span>{size.toFixed(2)}</span><span>{sum(list, i + 1).toFixed(2)}</span>
        </button>
      </li>
    ));

  return (
    <div className="book" style={{ "--book-ms": `${duration}ms`, "--flash": flash } as CSSProperties} onPointerLeave={() => setOn(null)}>
      <div className="book-head" aria-hidden="true"><span>Price</span><span>Size</span><span>Total</span></div>
      <ul className="book-asks">{rows(asks, "Sell")}</ul>
      <p>
        {picked && total
          ? <span key="sum"><b>{total.toFixed(2)} {unit}</b> at {format(picked.reduce((n, [p, s]) => n + p * s, 0) / total)} on average</span>
          : <span key="gap"><b>{format((asks[0][0] + bids[0][0]) / 2)}</b> Spread {format(asks[0][0] - bids[0][0])}</span>}
      </p>
      <ul>{rows(bids, "Buy")}</ul>
    </div>
  );
}
