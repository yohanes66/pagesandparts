import { GrowthPlanner } from "../../parts/growth-planner";
import { control, usd, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "GrowthPlanner", fixed: ["format={usd}"], size: [28, 24], easing: [0.3, 1.35, 0.4, 1],
  controls: { rate: control("Yearly return", 0, 12, 0.5, 6, "%"), years: control("Years", 3, 30, 1, 12, ""), stagger: control("Stagger", 0, 100, 5, 25, "ms") },
  auto: async (h) => { await h.slide("input", 800, 1300); await h.wait(700); for (const i of [11, 7, 3]) await h.hover(`.grow-bars > span:nth-child(${i})`, [[0.5, 0.8], [0.6, 0.8]], 350, true); h.leave(".grow-bars > span:nth-child(3)"); await h.slide("input", 125, 1100); await h.wait(700); await h.slide("input", 400, 700); await h.wait(900); },
  render: (v) => <GrowthPlanner format={usd} {...v} />,
};
