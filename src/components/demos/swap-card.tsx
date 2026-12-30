import { SwapCard } from "../../parts/swap-card";
import eth from "../../assets/logos/eth.svg";
import usdc from "../../assets/logos/usdc.svg";
import { control, type Demo } from "../demo-kit";

const tokens: Parameters<typeof SwapCard>[0]["tokens"] = [
  { symbol: "ETH", name: "Ether", logo: <img src={eth.src} alt="" />, price: 3600 },
  { symbol: "USDC", name: "USD Coin", logo: <img src={usdc.src} alt="" />, price: 1 },
];

export const demo: Demo = {
  tag: "SwapCard", fixed: ["tokens={[eth, usdc]}", "start={0.5}"], size: [25, 19],
  controls: { duration: control("Duration", 200, 1600, 20, 620, "ms"), swing: control("Swing", 0, 4, 0.1, 1.6, "em") },
  auto: async (h) => { await h.click(".swap-flip"); await h.wait(1600); await h.click(".swap-flip"); await h.wait(700); for (const n of ["1", "1.", "1.2", "1.25"]) { await h.type("[data-top] input", n, true); } await h.wait(1200); await h.type("[data-top] input", "0.5", true); await h.wait(900); },
  render: (v) => <SwapCard tokens={tokens} start={0.5} {...v} />,
};
