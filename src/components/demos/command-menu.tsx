import { CommandMenu } from "../../parts/command-menu";
import { control, icon, type Demo } from "../demo-kit";

const commands = [["Create a project", "M5 12h14M12 5v14", "C"], ["Invite a teammate", "M14 8a4 4 0 11-8 0 4 4 0 018 0zM3 20c0-3.5 3-5.5 7-5.5 2 0 3.7.5 5 1.5M18 14v6M15 17h6", "I"], ["Open billing", "M3 7h18v11H3zM3 11h18M7 15h3", "B"], ["Switch to dark mode", "M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z", "D"], ["Copy the page link", "M10 14a4 4 0 005.7 0l3-3A4 4 0 0013 5.3l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1", "L"]].map(([label, d, keys]) => ({ label, icon: icon(d), keys }));

export const demo: Demo = {
  tag: "CommandMenu", fixed: ["items={commands}", "onRun={run}"], size: [27, 21.5], easing: [0.2, 1.1, 0.3, 1],
  controls: { rows: control("Rows", 2, 5, 1, 5, ""), duration: control("Duration", 0, 800, 20, 220, "ms") },
  auto: async (h) => { for (const i of [2, 4, 3]) await h.hover(`.palette li:nth-child(${i})`, [[0.4, 0.5], [0.45, 0.5]], 450, true); await h.type(".palette input", "in"); await h.wait(1400); await h.type(".palette input", "", true); await h.wait(900); },
  render: (v) => <div style={{ height: "19.5em" }}><CommandMenu items={commands} {...v} /></div>,
};
