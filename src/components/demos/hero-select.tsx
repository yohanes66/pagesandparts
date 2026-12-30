import { HeroSelect } from "../../parts/hero-select";
import { art, control, type Demo } from "../demo-kit";

const party = [
  { name: "Bram", role: "Knight, stands in front", image: art("hero-knight"), color: "#ffdc8a", stats: { Power: 72, Armour: 94, Speed: 34, Magic: 18 } },
  { name: "Wren", role: "Ranger, never seen", image: art("hero-ranger"), color: "#b9edd5", stats: { Power: 58, Armour: 40, Speed: 96, Magic: 36 } },
  { name: "Odile", role: "Mage, reads a lot", image: art("hero-mage"), color: "#d3c9ff", stats: { Power: 44, Armour: 26, Speed: 52, Magic: 98 } },
];

export const demo: Demo = {
  tag: "HeroSelect", fixed: ['label="Choose your hero"', "heroes={heroes}", "onSelect={setHero}"], size: [31, 21], easing: [0.3, 1.15, 0.4, 1],
  controls: { duration: control("Duration", 100, 1500, 20, 520, "ms"), stagger: control("Stagger", 0, 250, 5, 60, "ms") },
  auto: async (h) => { for (const i of [2, 3, 1]) { await h.click(`.heroes-pick label:nth-child(${i}) input`); await h.wait(1600); } },
  render: (v) => <HeroSelect label="Choose your hero" heroes={party} {...v} />,
};
