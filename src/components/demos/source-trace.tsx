import { SourceTrace } from "../../parts/source-trace";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "SourceTrace", fixed: ["left={claims}", "right={sources}", "links={links}"], size: [29, 16],
  controls: { speed: control("Pulse", 400, 4000, 100, 1400, "ms"), curve: control("Curve", 0, 1, 0.05, 0.5, "") },
  auto: async (h) => { for (const s of ["ul:first-child li:nth-child(2)", "ul:last-child li:nth-child(3)", "ul:first-child li:nth-child(3)", "ul:first-child li:nth-child(1)"]) { await h.click(`${s} button`); await h.wait(1700); } },
  render: (v) => <SourceTrace left={["Opens at six", "Best view", "Kind staff"]} right={["Their menu", "Map reviews", "A food blog"]} links={[[0, 0], [1, 1], [1, 2], [2, 1], [2, 2]]} {...v} />,
};
