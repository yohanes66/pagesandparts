import { LootChest } from "../../parts/loot-chest";
import { art, control, rare, type Demo } from "../demo-kit";

const loot = [["Tidebreaker", "Legendary", "sword", rare.legend], ["Night bottle", "Rare", "potion", rare.rare], ["Heart of Oma", "Epic", "gem", rare.epic]].map(([name, rarity, image, color]) => ({ name, rarity, image: art(image), color }));

export const demo: Demo = {
  tag: "LootChest", fixed: ['closed="/chest-closed.webp"', 'opened="/chest-open.webp"', "rewards={rewards}", "onOpen={give}"], size: [22, 24], easing: [0.25, 1.35, 0.4, 1],
  controls: { tension: control("Tension", 100, 2500, 50, 900, "ms"), rise: control("Rise", 5, 12, 0.5, 10, "em") },
  auto: async (h) => { await h.click(".loot"); await h.wait(3600); await h.click(".loot"); await h.wait(1000); },
  render: (v) => <LootChest closed={art("chest-closed")} opened={art("chest-open")} rewards={loot} {...v} />,
};
