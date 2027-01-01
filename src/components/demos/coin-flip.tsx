import { CoinFlip } from "../../parts/coin-flip";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "CoinFlip", fixed: ['metal="gold"', 'initialSide="heads"'], size: [21, 23],
  controls: { duration: control("Flip time", 600, 2000, 50, 1150, "ms"), turns: control("Turns", 1, 6, 1, 3, "") },
  auto: async (h, v) => { await h.click(".coin-flip-button"); await h.wait(v.duration + 600); await h.drag(".coin-stage", 4.5, 1, 750); await h.wait(500); await h.click(".coin-spin-button"); await h.wait(1800); await h.click(".coin-spin-button"); await h.wait(700); h.restart(); await h.wait(500); },
  render: (v) => <CoinFlip metal="gold" initialSide="heads" duration={v.duration} turns={v.turns} />,
};
