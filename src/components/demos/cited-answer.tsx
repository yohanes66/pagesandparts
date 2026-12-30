import { CitedAnswer } from "../../parts/cited-answer";
import { control, type Demo } from "../demo-kit";

const cited = ["The ridge walk is best early, ", { text: "before eight the path is still in the shade", source: 0 }, ". ", { text: "It takes about ninety minutes there and back", source: 1 }, ", and there is a café at the far end that ", { text: "opens at seven", source: 2 }, "."];
const pagesRead = [
  { site: "Island walks", title: "Ridge walk, a short guide", quote: "Start by seven. After eight there is no shade until the village.", color: "#b9edd5" },
  { site: "Trail notes", title: "Times and distances", quote: "4.2 km return. Most people need an hour and a half.", color: "#ffdc8a" },
  { site: "Kopi Senja", title: "Opening hours", quote: "Every day from 07:00. The kitchen follows at eight.", color: "#d3c9ff" },
];

export const demo: Demo = {
  tag: "CitedAnswer", fixed: ["parts={answer}", "sources={sources}"], size: [29, 22.5], easing: [0.4, 0, 0.2, 1],
  controls: { sweep: control("Marker", 0, 2000, 50, 600, "ms"), duration: control("Arrow", 100, 1500, 20, 420, "ms") },
  auto: async (h) => { for (const i of [4, 6, 2]) { await h.click(`.cite p > span:nth-child(${i}) button`); await h.wait(2000); } },
  render: (v) => <CitedAnswer parts={cited} sources={pagesRead} {...v} />,
};
