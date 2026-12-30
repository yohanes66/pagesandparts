import { InventoryGrid } from "../../parts/inventory-grid";
import { art, control, rare, type Demo } from "../demo-kit";

const bag = [
  ["sword", "Tidebreaker", "42 damage", rare.legend], ["potion", "Night bottle", "Heals 35", rare.rare, 3], ["shield", "Round oak", "18 armour", rare.common],
  ["key", "Cellar key", "Opens one door", rare.common], ["boots", "Quiet boots", "+12 speed", rare.rare], ["gem", "Heart of Oma", "Sells for 900", rare.epic], ["scroll", "Old map", "Half of it", rare.common, 2],
].map(([id, name, note, color, count]) => ({ id, name, note, color, count, image: art(String(id)) }) as Parameters<typeof InventoryGrid>[0]["items"][number]);

export const demo: Demo = {
  tag: "InventoryGrid", fixed: ['label="Backpack"', "items={items}", "onChange={save}"], size: [23, 24], easing: [0.25, 1.25, 0.4, 1],
  controls: { lift: control("Lift", 1, 1.6, 0.05, 1.25, "x"), duration: control("Settle", 0, 1200, 20, 380, "ms") },
  auto: async (h) => { await h.drag('.bag [aria-label="Tidebreaker"]', 10, 5, 900); await h.wait(900); await h.drag('.bag [aria-label="Heart of Oma"]', -5, 5, 700); await h.wait(900); await h.drag('.bag [aria-label="Night bottle"]', 5, 0, 600); await h.wait(1000); h.restart(); await h.wait(600); },
  render: (v) => <InventoryGrid label="Backpack" items={bag} {...v} />,
};
