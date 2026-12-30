import { useState } from "react";
import { ComboCounter } from "../../parts/combo-counter";
import { art, control, type Demo } from "../demo-kit";

function Practice(props: { time: number; kick: number }) {
  const [hits, setHits] = useState(0);
  return (
    <div className="demo-col">
      <ComboCounter hits={hits} {...props} />
      <button type="button" className="demo-target" aria-label="Hit the shield" onClick={() => setHits(hits + 1)}><img key={hits} src={art("shield")} alt="" /></button>
    </div>
  );
}

export const demo: Demo = {
  tag: "ComboCounter", fixed: ["hits={hits}", "onEnd={addScore}"], size: [22, 18], easing: [0.2, 1.4, 0.4, 1],
  controls: { time: control("Time to hit", 500, 4000, 100, 1400, "ms"), kick: control("Kick", 1, 2.5, 0.1, 1.5, "x") },
  auto: async (h) => { for (let i = 0; i < 10; i++) await h.click(".demo-target"); await h.wait(2800); },
  render: (v) => <Practice time={v.time} kick={v.kick} />,
};
