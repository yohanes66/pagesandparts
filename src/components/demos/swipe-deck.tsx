import { SwipeDeck } from "../../parts/swipe-deck";
import { control, places, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "SwipeDeck", fixed: ["cards={places}", "onSwipe={save}"], size: [20, 26],
  controls: { threshold: control("Threshold", 40, 200, 5, 90, "px"), tilt: control("Tilt", 0, 24, 1, 9, "deg") },
  auto: async (h) => { await h.drag(".deck-card:last-child", 9, -1, 480); await h.wait(1100); await h.drag(".deck-card:last-child", -9, -1, 480); await h.wait(1100); await h.click(".deck-actions button:last-child"); await h.wait(1200); },
  render: (v) => <SwipeDeck cards={places} {...v} />,
};
