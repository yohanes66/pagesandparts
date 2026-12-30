import { Ranking } from "../../parts/ranking";
import { control, Next, type Demo } from "../demo-kit";

const weeks = [[44, 38, 27, 19], [31, 40, 46, 22], [28, 33, 41, 52], [49, 24, 36, 30]];
const brands = [["Lattera", "#ffd98a"], ["Puregard", "#a9d4ff"], ["Soapify", "#9be8c4"], ["Cleanly", "#ffb8e0"]];

export const demo: Demo = {
  tag: "Ranking", fixed: ["rows={brands}"], size: [25, 21], easing: [0.3, 1.25, 0.4, 1],
  controls: { duration: control("Duration", 150, 1800, 50, 700, "ms"), stagger: control("Stagger", 0, 200, 5, 45, "ms") },
  auto: async (h) => { await h.click(".demo-btn"); await h.wait(1800); },
  render: (v) => <Next list={weeks} label="Next week">{(week) => <Ranking rows={brands.map(([name, color], i) => ({ name, color, value: week[i] }))} format={(n) => `${n}%`} {...v} />}</Next>,
};
