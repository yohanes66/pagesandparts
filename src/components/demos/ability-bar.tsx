import { AbilityBar } from "../../parts/ability-bar";
import { control, icon, type Demo } from "../demo-kit";

const abilities = [
  ["Fireball", "1", "#ff9b7d", 2600, "M12 3c.6 3.4 5.5 5.3 5.5 10.3a5.5 5.5 0 01-11 0c0-2.1 1-3.4 2.1-4.5.3 1.5 1 2.3 1.9 2.6C10.2 8.5 10.7 5.5 12 3z"],
  ["Frost", "2", "#a9d4ff", 4200, "M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"],
  ["Mend", "3", "#9be8c4", 6000, "M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"],
  ["Gale", "4", "#c9bcff", 3400, "M3 9h11.5a2.8 2.8 0 10-2.7-3.5M3 13h15.5a2.8 2.8 0 11-2.7 3.5M3 17h7.5a2 2 0 11-1.9 2.6"],
].map(([name, hotkey, color, cooldown, d]) => ({ name: String(name), hotkey: String(hotkey), color: String(color), cooldown: +cooldown, icon: icon(String(d)) }));

export const demo: Demo = {
  tag: "AbilityBar", fixed: ['label="Abilities"', "items={abilities}", "onUse={cast}"], size: [25, 9.5], easing: [0.3, 1.5, 0.4, 1],
  controls: { pace: control("Pace", 0.5, 4, 0.1, 1, "x"), pop: control("Pop", 1, 1.6, 0.05, 1.2, "x") },
  auto: async (h) => { for (const i of [1, 4, 2]) { await h.click(`.skills button:nth-child(${i})`); await h.wait(350); } await h.click(".skills button:nth-child(4)"); await h.wait(900); await h.click(".skills button:nth-child(1)"); await h.wait(500); await h.click(".skills button:nth-child(3)"); await h.wait(3200); },
  render: (v) => <AbilityBar label="Abilities" items={abilities} {...v} />,
};
