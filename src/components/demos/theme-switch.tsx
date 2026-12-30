import { ThemeSwitch } from "../../parts/theme-switch";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "ThemeSwitch", fixed: ["onChange={setDark}"], size: [15, 8], easing: [0.5, -0.25, 0.25, 1.2],
  controls: { duration: control("Sunset", 200, 2400, 50, 700, "ms") },
  auto: async (h) => { await h.click(".sky"); await h.wait(1900); },
  render: (v) => <ThemeSwitch {...v} />,
};
