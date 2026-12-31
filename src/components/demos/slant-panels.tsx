import { SlantPanels } from "../../parts/slant-panels";
import { art, control, type Demo } from "../demo-kit";

const guilds = [
  { name: "Bram", role: "Knight", note: "Has never lost a door he was told to hold.", image: art("hero-knight"), color: "#ff3d7f", pattern: "rays" as const },
  { name: "Wren", role: "Ranger", note: "You will not see her. That is the point.", image: art("hero-ranger"), color: "#ffc400", pattern: "dots" as const },
  { name: "Odile", role: "Mage", note: "Read every book in the tower, twice.", image: art("hero-mage"), color: "#3a3aff", pattern: "rings" as const },
];

export const demo: Demo = {
  tag: "SlantPanels", fixed: ['label="Choose a guild"', "panels={guilds}", "onOpen={setGuild}"], size: [31, 22], easing: [0.25, 1.15, 0.35, 1],
  controls: { grow: control("Grow", 1.2, 4, 0.1, 2.1, "x"), slant: control("Slant", 0, 14, 1, 8, "deg"), duration: control("Duration", 150, 1600, 10, 560, "ms") },
  auto: async (h) => { for (const i of [1, 2, 3]) { await h.click(`.slants button:nth-child(${i})`); await h.wait(1500); } await h.click(".slants button:nth-child(3)"); await h.wait(1200); },
  render: (v) => <SlantPanels label="Choose a guild" panels={guilds} {...v} />,
};
