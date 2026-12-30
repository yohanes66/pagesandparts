import { Funnel } from "../../parts/funnel";
import { control, Next, count, type Demo } from "../demo-kit";

const visits = [[8200, 4920, 2310, 1180], [8200, 6350, 4140, 1960], [8200, 3900, 1420, 610]].map((row) => ["Visited", "Signed up", "Activated", "Paid"].map((name, i) => ({ name, value: row[i] })));

export const demo: Demo = {
  tag: "Funnel", fixed: ['label="Visit to paid"', "steps={steps}", "format={count}"], size: [28, 23], easing: [0.3, 1.1, 0.35, 1],
  controls: { duration: control("Duration", 100, 2000, 50, 700, "ms"), curve: control("Curve", 0, 1, 0.05, 0.6, "") },
  auto: async (h) => { for (const i of [2, 3, 4]) await h.hover(`.funnel li:nth-child(${i}) button`, [[0.5, 0.4], [0.6, 0.4]], 900, true); h.leave(".funnel ol"); await h.click(".demo-btn"); await h.wait(1500); },
  render: (v) => <Next list={visits} label="Next month">{(steps) => <Funnel label="Visit to paid" steps={steps} format={count} {...v} />}</Next>,
};
