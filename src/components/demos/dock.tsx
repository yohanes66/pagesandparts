import { Dock } from "../../parts/dock";
import { control, icon, type Demo } from "../demo-kit";

const app = (color: string, d: string) => <span className="demo-app" style={{ background: color }}>{icon(d)}</span>;
const apps = [
  { label: "Home", icon: app("#a9d4ff", "M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z") },
  { label: "Mail", icon: app("#ffc53d", "M4 6h16v12H4zM4 7l8 6 8-6") },
  { label: "Music", icon: app("#ff7a59", "M9 18V6l10-2v12M9 18a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zM19 16a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z") },
  { label: "Photos", icon: app("#9be8c4", "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01") },
  { label: "Notes", icon: app("#c9bcff", "M6 4h12v16H6zM9 9h6M9 13h6M9 17h3") },
  { label: "Settings", icon: app("#ffb8e0", "M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4") },
];

export const demo: Demo = {
  tag: "Dock", fixed: ["items={apps}"], size: [23, 10.5],
  controls: { magnify: control("Magnify", 1, 2.5, 0.05, 1.75, "x"), reach: control("Reach", 0.5, 5, 0.1, 2.4, "") },
  auto: async (h) => { await h.hover(".dock", [[0.05, 0.5], [0.9, 0.5], [0.42, 0.5]], 3000, true); await h.click(".dock li:nth-child(3) button"); await h.wait(900); h.leave(".dock"); await h.wait(900); },
  render: (v) => <div style={{ paddingTop: "3em" }}><Dock items={apps} {...v} /></div>,
};
