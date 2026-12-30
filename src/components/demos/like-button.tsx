import { LikeButton } from "../../parts/like-button";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "LikeButton", fixed: ["count={1284}"], size: [13, 9],
  controls: { pieces: control("Pieces", 4, 32, 1, 14, ""), spread: control("Spread", 1.5, 7, 0.1, 3.4, "em") },
  auto: async (h) => { await h.click(".like"); await h.wait(1700); await h.click(".like"); await h.wait(500); },
  render: (v) => <LikeButton count={1284} {...v} />,
};
