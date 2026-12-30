import { PinInput } from "../../parts/pin-input";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "PinInput", fixed: ["check={isRight}"], size: [20, 9.5],
  controls: { shake: control("Shake", 0, 2, 0.1, 0.6, "em"), wave: control("Wave", 0, 200, 5, 70, "ms") },
  auto: async (h) => { await h.type("input", "1234"); await h.wait(1300); await h.type("input", "4921"); await h.wait(2000); h.restart(); await h.wait(700); },
  render: (v) => <PinInput check={(code) => code === "4921"} {...v} />,
};
