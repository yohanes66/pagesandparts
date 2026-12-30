import { HourglassLoader } from "../../parts/hourglass-loader";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "HourglassLoader", fixed: ['label="Loading"'], size: [21, 24],
  controls: { duration: control("Pour time", 2500, 12000, 500, 6500, "ms") },
  auto: async (h, v) => {
    await h.click(".hg-action"); await h.wait(v.duration * 0.35);
    await h.click(".hg-action"); await h.wait(750);
    await h.click(".hg-action"); await h.wait(v.duration * 0.85 + 600);
    await h.click(".hg-action"); await h.wait(1800); h.restart(); await h.wait(500);
  },
  render: (v) => <HourglassLoader label="Loading" duration={v.duration} />,
};
