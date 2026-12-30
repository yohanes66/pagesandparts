import { MetricGrid } from "../../parts/metric-grid";
import { control, type Demo } from "../demo-kit";

const metrics = [
  { label: "Revenue", value: "$48.2k", change: 12, points: [20, 24, 22, 30, 28, 36, 34, 44] },
  { label: "New users", value: "1,294", change: 8, points: [12, 18, 16, 15, 22, 21, 27, 30] },
  { label: "Churn", value: "2.1%", change: -4, points: [30, 28, 29, 24, 25, 20, 18, 17] },
  { label: "Sessions", value: "86.4k", change: 21, points: [10, 12, 18, 17, 25, 24, 33, 41] },
];

export const demo: Demo = {
  tag: "MetricGrid", fixed: ["items={metrics}"], size: [29, 21], easing: [0.3, 1.15, 0.35, 1],
  controls: { grow: control("Grow", 1, 2, 0.1, 1.8, "x"), duration: control("Duration", 100, 1600, 20, 520, "ms") },
  auto: async (h) => { for (const i of [1, 4, 2, 2]) { await h.click(`.metrics button:nth-child(${i})`); await h.wait(1500); } },
  render: (v) => <MetricGrid items={metrics} {...v} />,
};
