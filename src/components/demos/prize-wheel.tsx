import { PrizeWheel } from "../../parts/prize-wheel";
import { art, control, type Demo } from "../demo-kit";

const wins = [["Potion", "potion", "#ffcfe8"], ["Shield", "shield", "#c3e0ff"], ["Gem", "gem", "#ffdc8a"], ["Boots", "boots", "#b9edd5"], ["Key", "key", "#d3c9ff"], ["Bow", "bow", "#ffb39c"]].map(([name, image, color]) => ({ name, image: art(image), color }));

export const demo: Demo = {
  tag: "PrizeWheel", fixed: ["prizes={prizes}", "draw={pickOnServer}", "onWin={give}"], size: [21, 25], easing: [0.12, 0.72, 0.08, 1],
  controls: { turns: control("Turns", 1, 12, 1, 5, ""), duration: control("Duration", 800, 9000, 100, 4200, "ms") },
  auto: async (h) => { await h.click(".wheel button"); await h.wait(6200); },
  render: (v) => <PrizeWheel prizes={wins} {...v} />,
};
