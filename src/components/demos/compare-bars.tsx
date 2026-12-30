import { CompareBars } from "../../parts/compare-bars";
import { control, usd, type Demo } from "../demo-kit";

const months = [["Jul", 42, 31], ["Aug", 38, 40], ["Sep", 55, 37], ["Oct", 61, 44], ["Nov", 72, 58], ["Dec", 66, 49]].map(([name, now, before]) => ({ name, now: +now * 1000, before: +before * 1000 }) as Parameters<typeof CompareBars>[0]["bars"][number]);

export const demo: Demo = {
  tag: "CompareBars", fixed: ['label="Revenue"', "bars={months}", "format={usd}"], size: [26, 21], easing: [0.3, 1.25, 0.4, 1],
  controls: { duration: control("Duration", 100, 1600, 20, 520, "ms"), stagger: control("Stagger", 0, 150, 5, 35, "ms") },
  auto: async (h) => { await h.click(".versus-head button"); await h.wait(1300); for (const i of [2, 4, 5]) await h.hover(`.versus li:nth-child(${i}) button`, [[0.5, 0.5], [0.6, 0.5]], 700, true); h.leave(".versus ul"); await h.wait(300); await h.click(".versus-head button"); await h.wait(1300); },
  render: (v) => <CompareBars label="Revenue" bars={months} format={usd} {...v} />,
};
