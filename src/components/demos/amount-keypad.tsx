import { AmountKeypad } from "../../parts/amount-keypad";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "AmountKeypad", fixed: ["balance={2480}", "onChange={setAmount}"], size: [21, 24.5], easing: [0.3, 1.7, 0.4, 1],
  controls: { drop: control("Drop", 0, 1.5, 0.05, 0.5, "em"), shake: control("Shake", 0, 1.5, 0.05, 0.5, "em") },
  auto: async (h) => { const key = (n: number) => h.click(`.keypad-keys button:nth-child(${n})`); for (const n of [1, 2, 5, 11]) await key(n); await h.wait(700); await key(11); await h.wait(1100); for (let i = 0; i < 5; i++) await key(12); await h.wait(500); },
  render: (v) => <AmountKeypad balance={2480} {...v} />,
};
