import { CandleChart, type Candle } from "../../parts/candle-chart";
import { control, usd, Next, dice, type Demo } from "../demo-kit";

const candles: Candle[] = [];
for (let i = 0, last = 3180, roll = dice(12); i < 90; i++) {
  const close = Math.round(last + (roll() - 0.47) * 90);
  candles.push([last, Math.round(Math.max(last, close) + roll() * 32), Math.round(Math.min(last, close) - roll() * 32), close]);
  last = close;
}

export const demo: Demo = {
  tag: "CandleChart", fixed: ['label="ETH / USD"', "candles={candles}", "format={usd}"], size: [28, 23.5], easing: [0.3, 0.9, 0.2, 1],
  controls: { count: control("In view", 8, 30, 1, 18, ""), duration: control("Move", 100, 1600, 50, 600, "ms") },
  auto: async (h) => { await h.click(".demo-btn"); await h.wait(800); await h.click(".demo-btn"); await h.wait(900); await h.hover(".candle-plot", [[0.9, 0.5], [0.25, 0.4], [0.6, 0.6]], 2600); await h.wait(700); },
  render: (v) => <Next list={Array.from({ length: 60 }, (_, i) => candles.slice(0, i + 31))} label="Next candle">{(seen) => <CandleChart label="ETH / USD" candles={seen} format={usd} {...v} />}</Next>,
};
