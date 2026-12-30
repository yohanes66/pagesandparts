import { CardFreeze } from "../../parts/card-freeze";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "CardFreeze", fixed: ['bank="Kaia"', 'name="Maya Putri"', 'digits="5210 07•• •••• 8846"', "onChange={setFrozen}"], size: [22, 18.5], easing: [0.4, 0.1, 0.2, 1],
  controls: { duration: control("Freeze", 200, 3000, 50, 1100, "ms"), blur: control("Blur", 0, 14, 1, 5, "px") },
  auto: async (h) => { await h.click(".freeze button"); await h.wait(2500); await h.click(".freeze button"); await h.wait(1500); },
  render: (v) => <CardFreeze bank="Kaia" name="Maya Putri" digits="5210 07•• •••• 8846" {...v} />,
};
