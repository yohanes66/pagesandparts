import { WorkspaceSwitcher } from "../../parts/workspace-switcher";
import { control, type Demo } from "../demo-kit";

const spaces = [{ id: "oma", name: "Oma Studio", note: "Business, 12 people", color: "#ffc53d" }, { id: "kaia", name: "Kaia Hotels", note: "Team, 6 people", color: "#9be8c4" }, { id: "lune", name: "Lune Atelier", note: "Starter, just you", color: "#ffb8e0" }];

export const demo: Demo = {
  tag: "WorkspaceSwitcher", fixed: ["items={workspaces}", "onSwitch={open}"], size: [21, 20], easing: [0.3, 1.2, 0.4, 1],
  controls: { duration: control("Duration", 100, 1200, 20, 380, "ms"), bounce: control("Bounce", 1, 2.5, 0.1, 1.2, "") },
  auto: async (h) => { for (const i of [2, 3, 1]) { await h.click(".spaces-now"); await h.wait(700); await h.click(`.spaces li:nth-child(${i}) button`); await h.wait(1200); } },
  render: (v) => <div style={{ height: "17em" }}><WorkspaceSwitcher items={spaces} {...v} /></div>,
};
