import { HeatMap } from "../../parts/heat-map";
import { control, Next, dice, type Demo } from "../demo-kit";

const years = [7, 23].map((seed) => { const roll = dice(seed); return Array.from({ length: 18 * 7 }, (_, i) => (roll() < (i % 7 > 4 ? 0.6 : 0.14) ? 0 : Math.ceil(roll() ** 1.6 * (6 + i / 10)))); });
const dayName = (i: number) => new Date(Date.UTC(2026, 7, 24 + i)).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" });

export const demo: Demo = {
  tag: "HeatMap", fixed: ['label="Contributions, 18 weeks"', "days={days}", "name={dayName}"], size: [28, 18.5],
  controls: { bump: control("Bump", 0, 1, 0.05, 0.45, "x"), stagger: control("Stagger", 0, 80, 2, 22, "ms") },
  auto: async (h) => { await h.hover(".heat-days", [[0.1, 0.3], [0.45, 0.75], [0.7, 0.2], [0.92, 0.6]], 3200); await h.wait(400); await h.click(".demo-btn"); await h.wait(1500); },
  render: (v) => <Next list={years} label="Another person">{(days) => <HeatMap label="Contributions, 18 weeks" days={days} name={dayName} {...v} />}</Next>,
};
