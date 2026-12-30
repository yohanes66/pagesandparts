import { OrderBook } from "../../parts/order-book";
import { control, usd, Next, dice, type Demo } from "../demo-kit";

// Each turn changes about a third of the rows.
type Book = Pick<Parameters<typeof OrderBook>[0], "asks" | "bids">;
const books: Book[] = [];
for (let i = 0, roll = dice(41); i < 24; i++) {
  const size = (old?: number) => (old && roll() > 0.35 ? old : Math.round(roll() * 260 + 30) / 100);
  const side = (from: number, by: number, old?: Book["asks"]) => [0, 1, 2, 3].map((n): [number, number] => [from + n * by, size(old?.[n][1])]);
  books.push({ asks: side(3602, 1, books[i - 1]?.asks), bids: side(3600, -1, books[i - 1]?.bids) });
}

export const demo: Demo = {
  tag: "OrderBook", fixed: ["asks={asks}", "bids={bids}", 'unit="ETH"', "format={usd}", "onPick={setPrice}"], size: [26, 26], easing: [0.3, 0.9, 0.2, 1],
  controls: { duration: control("Bars", 100, 1500, 50, 500, "ms"), flash: control("Flash", 0, 1, 0.05, 0.5, "") },
  auto: async (h) => { await h.click(".demo-btn"); await h.wait(900); await h.click(".demo-btn"); await h.wait(900); for (const i of [1, 2, 4]) { await h.hover(`.book ul:last-child li:nth-child(${i}) button`, [[0.55, 0.5], [0.6, 0.5]], 500, true); } await h.wait(700); h.leave(".book ul:last-child li:nth-child(4) button"); await h.wait(500); },
  render: (v) => <Next list={books} label="New orders">{(now) => <OrderBook {...now} unit="ETH" format={usd} {...v} />}</Next>,
};
