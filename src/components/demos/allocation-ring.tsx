import { AllocationRing } from "../../parts/allocation-ring";
import { control, usd, Next, type Demo } from "../demo-kit";

const money = [
  [["Shares", 12400, "#2b3bff"], ["Bonds", 6200, "#a9d4ff"], ["Gold", 3100, "#ffc53d"], ["Crypto", 2300, "#ff7a59"]],
  [["Shares", 9600, "#2b3bff"], ["Bonds", 8400, "#a9d4ff"], ["Gold", 4800, "#ffc53d"], ["Crypto", 1200, "#ff7a59"]],
].map((mix) => mix.map(([name, value, color]) => ({ name, value, color }) as { name: string; value: number; color: string }));

export const demo: Demo = {
  tag: "AllocationRing", fixed: ['label="Portfolio"', "parts={parts}", "format={usd}"], size: [30, 21],
  controls: { thickness: control("Thickness", 4, 18, 1, 11, ""), gap: control("Gap", 0, 6, 0.2, 1.6, "%"), duration: control("Duration", 100, 1600, 50, 700, "ms") },
  auto: async (h) => { for (const i of [1, 2, 4]) { await h.hover(`.ring li:nth-child(${i}) button`, [[0.6, 0.5], [0.65, 0.5]], 750, true); } h.leave(".ring li:nth-child(4) button"); await h.click(".demo-btn"); await h.wait(1500); },
  render: (v) => <Next list={money} label="Rebalance">{(parts) => <AllocationRing label="Portfolio" parts={parts} format={usd} {...v} />}</Next>,
};
