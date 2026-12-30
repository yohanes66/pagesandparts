import { Gauge } from "../../parts/gauge";
import { control, Next, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "Gauge", fixed: ['label="Server load"', "value={load}", "format={percent}"], size: [21, 24], easing: [0.3, 1.5, 0.45, 1],
  controls: { ticks: control("Marks", 11, 81, 10, 41, ""), duration: control("Swing", 200, 2400, 50, 900, "ms"), swing: control("Overshoot", 1, 2.5, 0.1, 1.5, "") },
  auto: async (h) => { await h.click(".demo-btn"); await h.wait(1900); },
  render: (v) => <Next list={[38, 72, 94, 16]} label="Check again">{(load) => <Gauge label="Server load" value={load} format={(n) => `${n}%`} {...v} />}</Next>,
};
