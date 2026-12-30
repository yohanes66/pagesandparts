import { InviteField } from "../../parts/invite-field";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "InviteField", fixed: ["onInvite={send}"], size: [26, 15], easing: [0.3, 1.6, 0.4, 1],
  controls: { duration: control("Duration", 100, 1200, 20, 380, "ms"), shake: control("Shake", 0, 1.5, 0.05, 0.5, "em") },
  auto: async (h) => { for (const text of ["maya@", "maya@oma.co", "maya@oma.co "]) { await h.type(".invite input", text, true); await h.wait(300); } await h.type(".invite input", "bimo@oma.co ", true); await h.wait(700); await h.type(".invite input", "laras ", true); await h.wait(1300); await h.type(".invite input", "laras@oma.co ", true); await h.wait(800); await h.click(".invite-send"); await h.wait(2200); },
  render: (v) => <InviteField {...v} />,
};
