import { BeforeAfter } from "../../parts/before-after";
import lobbyAfter from "../../assets/lobby-after.webp";
import lobbyBefore from "../../assets/lobby-before.webp";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "BeforeAfter", fixed: ['before="/lobby-before.webp"', 'after="/lobby-after.webp"', 'name="Hotel lobby"'], size: [30, 17],
  controls: { start: control("Start", 0, 100, 1, 42, "%"), handle: control("Handle", 2, 5, 0.1, 3.2, "em") },
  auto: async (h) => { await h.slide("input", 84, 1100); await h.wait(400); await h.slide("input", 14, 1400); await h.wait(400); await h.slide("input", 50, 900); await h.wait(700); },
  render: (v) => <BeforeAfter before={lobbyBefore.src} after={lobbyAfter.src} name="Hotel lobby" {...v} />,
};
