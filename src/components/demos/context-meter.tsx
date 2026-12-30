import { ContextMeter } from "../../parts/context-meter";
import { control, Next, type Demo } from "../demo-kit";

const windows = [[8, 12, 9], [8, 34, 26], [8, 58, 71], [8, 58, 11]].map((row) => [["Instructions", "#ffc53d"], ["Files", "#a9d4ff"], ["Chat", "#2b3bff"]].map(([name, color], i) => ({ name, color, value: row[i] })));

export const demo: Demo = {
  tag: "ContextMeter", fixed: ['label="Context"', "parts={parts}", "limit={200}", "format={tokens}"], size: [29, 23], easing: [0.3, 2, 0.4, 1],
  controls: { cells: control("Squares", 40, 160, 20, 120, ""), stagger: control("Stagger", 0, 40, 1, 6, "ms") },
  auto: async (h) => { await h.click(".demo-btn"); await h.wait(1500); await h.click(".demo-btn"); await h.wait(1500); for (const i of [2, 3]) await h.hover(`.ctx li:nth-child(${i}) button`, [[0.5, 0.5], [0.6, 0.5]], 700, true); h.leave(".ctx ul"); await h.click(".demo-btn"); await h.wait(2000); await h.click(".demo-btn"); await h.wait(1200); },
  render: (v) => <Next list={windows} label="Keep talking">{(parts) => <ContextMeter label="Context" parts={parts} limit={160} format={(n) => `${n}k`} {...v} />}</Next>,
};
