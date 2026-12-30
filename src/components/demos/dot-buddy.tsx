import { useState } from "react";
import { DotBuddy } from "../../parts/dot-buddy";
import { control, type Demo } from "../demo-kit";

function Buddy(props: { look: number; squish: number }) {
  const moods = [["idle", "Wait"], ["listening", "Listen"], ["thinking", "Think"], ["happy", "Cheer"], ["sleeping", "Sleep"]] as const;
  const [mood, setMood] = useState<(typeof moods)[number][0]>("idle");
  return (
    <div className="demo-col">
      <DotBuddy mood={mood} onPoke={() => setMood(mood === "happy" ? "idle" : "happy")} {...props} />
      <div className="demo-moods">{moods.map(([m, label]) => <button key={m} type="button" aria-pressed={m === mood} onClick={() => setMood(m)}>{label}</button>)}</div>
    </div>
  );
}

export const demo: Demo = {
  tag: "DotBuddy", fixed: ["mood={mood}", "onPoke={cheer}"], size: [25, 19], easing: [0.3, 2.4, 0.4, 1],
  controls: { look: control("Look", 0, 1.6, 0.1, 0.9, "em"), squish: control("Squish", 0, 0.5, 0.05, 0.25, "") },
  auto: async (h) => { await h.hover(".buddy", [[-0.5, 0.2], [0.5, -0.3], [1.5, 0.2], [1.2, 1.1], [0.5, 0.6]], 2600); await h.click(".buddy"); await h.wait(1700); for (const i of [2, 3, 5, 1]) { await h.click(`.demo-moods button:nth-child(${i})`); await h.wait(1900); } },
  render: (v) => <Buddy look={v.look} squish={v.squish} />,
};
