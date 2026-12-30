import { LevelBar } from "../../parts/level-bar";
import { control, Next, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "LevelBar", fixed: ["xp={xp}", "onLevel={celebrate}"], size: [26, 15], easing: [0.35, 0.7, 0.25, 1],
  controls: { duration: control("Fill", 100, 2500, 50, 700, "ms"), pieces: control("Pieces", 0, 40, 1, 16, "") },
  auto: async (h) => { await h.click(".demo-btn"); await h.wait(2300); },
  render: (v) => <Next list={[380]} label="Finish a quest">{(gain, i) => <LevelBar xp={6420 + i * gain} {...v} />}</Next>,
};
