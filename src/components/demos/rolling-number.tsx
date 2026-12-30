import { RollingNumber } from "../../parts/rolling-number";
import { control, Next, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "RollingNumber", fixed: ["value={total}"], size: [21, 12], easing: [0.3, 1.25, 0.4, 1],
  controls: { duration: control("Roll", 200, 2000, 50, 900, "ms"), stagger: control("Stagger", 0, 150, 5, 45, "ms") },
  auto: async (h) => { await h.click(".demo-btn"); await h.wait(2000); },
  render: (v) => <Next list={[1248.5, 986.2, 12486.5, 7310.75]} label="New total">{(value) => <div className="demo-total"><RollingNumber value={value} {...v} /></div>}</Next>,
};
