import { ExpandGallery } from "../../parts/expand-gallery";
import { control, places, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "ExpandGallery", fixed: ["items={places}"], size: [30, 20], easing: [0.25, 1.12, 0.35, 1],
  controls: { grow: control("Grow", 2, 10, 0.5, 5, "x"), duration: control("Duration", 200, 1600, 20, 620, "ms") },
  auto: async (h) => { for (const i of [2, 4, 3, 1]) { await h.click(`button:nth-child(${i})`); await h.wait(1300); } },
  render: (v) => <ExpandGallery items={places} {...v} />,
};
