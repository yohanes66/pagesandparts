import { RewardTrack } from "../../parts/reward-track";
import { art, control, Next, type Demo } from "../demo-kit";

const rewards = [
  { id: "potion", goal: 250_000, name: "Night bottle", image: art("potion") },
  { id: "boots", goal: 500_000, name: "Quiet boots", image: art("boots") },
  { id: "key", goal: 1_000_000, name: "Cellar key", image: art("key") },
  { id: "chest", goal: 2_000_000, name: "Gold chest", image: art("chest-closed") },
];
const joined = [184_200, 612_480, 1_240_900, 2_016_300];

export const demo: Demo = {
  tag: "RewardTrack", fixed: ['label="players signed up"', "value={players}", "rewards={rewards}", "onClaim={give}"], size: [31, 27], easing: [0, 0, 1, 1],
  controls: { duration: control("Fill", 200, 3000, 50, 900, "ms"), jump: control("Jump", 0, 2, 0.1, 1, "em") },
  auto: async (h) => { await h.click(".demo-btn"); await h.wait(1700); await h.click('.track [data-state="open"] button'); await h.wait(900); await h.click(".demo-btn"); await h.wait(1700); await h.click('.track [data-state="open"] button'); await h.wait(900); await h.click(".demo-btn"); await h.wait(2200); await h.click(".demo-btn"); await h.wait(700); },
  render: (v) => <Next list={joined} label="More players join">{(value, i) => <RewardTrack key={Math.floor(i / joined.length)} label="players signed up" value={value} rewards={rewards} {...v} />}</Next>,
};
