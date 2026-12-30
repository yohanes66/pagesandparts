import { SparkLine } from "../../parts/spark-line";
import { control, usd, type Demo } from "../demo-kit";

// Few points with big steps, so the Smooth slider has something to smooth.
const series = {
  "7D": [1840, 2460, 2010, 3120, 2280, 2690, 1980, 3340, 2900],
  "30D": [3280, 2540, 2980, 1760, 2390, 1620, 2750, 2210, 3060],
  "90D": [1420, 1980, 1610, 2540, 2120, 3010, 2480, 3560, 3890],
};

export const demo: Demo = {
  tag: "SparkLine", fixed: ['label="Revenue"', "series={series}", "format={usd}"], size: [25, 16],
  controls: { morph: control("Morph", 0, 2000, 50, 600, "ms"), smooth: control("Smooth", 0, 1, 0.05, 1, "") },
  auto: async (h) => { await h.slide("input", 2, 1300); await h.wait(300); await h.click(".spark-head button:nth-child(2)"); await h.wait(900); await h.slide("input", 6, 1100); await h.click(".spark-head button:nth-child(3)"); await h.wait(1100); await h.click(".spark-head button:nth-child(1)"); await h.wait(900); },
  render: (v) => <SparkLine label="Revenue" series={series} format={usd} {...v} />,
};
