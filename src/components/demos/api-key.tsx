import { ApiKey } from "../../parts/api-key";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "ApiKey", fixed: ['name="Live key"', "value={key}"], size: [29, 9.5], easing: [0.3, 1.2, 0.4, 1],
  controls: { stagger: control("Stagger", 0, 80, 2, 18, "ms"), stay: control("Readable for", 1000, 15000, 500, 5000, "ms") },
  auto: async (h) => { await h.click(".key-head button:nth-child(2)"); await h.wait(1500); await h.click(".key-head button:nth-child(3)"); await h.wait(5200); },
  // Not a real key. The self-playing version leaves your clipboard alone.
  render: (v, auto) => <ApiKey name="Live key" value="demo_live_4fQ9xT2mLr7VbK1s" open={10} copy={auto ? () => {} : undefined} {...v} />,
};
