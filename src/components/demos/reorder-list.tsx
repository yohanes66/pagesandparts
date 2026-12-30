import { ReorderList } from "../../parts/reorder-list";
import { control, icon, type Demo } from "../demo-kit";

const tasks = [
  ["brief", "Read the brief", "#a9d4ff", "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"],
  ["sketch", "Sketch three ideas", "#ffc53d", "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"],
  ["build", "Build the best one", "#ff7a59", "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"],
  ["ship", "Ship it", "#9be8c4", "M20 4L3 11l6 2.5L20 4l-5 16-3.5-6.5M9 13.5V19l2.5-3"],
].map(([id, label, color, d]) => ({ id, label, color, icon: icon(d) }));

export const demo: Demo = {
  tag: "ReorderList", fixed: ["items={tasks}", "onChange={save}"], size: [23, 18], easing: [0.25, 1.25, 0.4, 1],
  controls: { lift: control("Lift", 1, 1.2, 0.01, 1.05, "x"), tilt: control("Tilt", -10, 10, 1, -2, "deg") },
  auto: async (h) => { await h.drag("li:nth-child(1)", 0.4, 7.8, 1100); await h.wait(700); await h.drag("li:nth-child(4)", -0.4, -7.8, 1100); await h.wait(700); h.restart(); await h.wait(500); },
  render: (v) => <ReorderList items={tasks} {...v} />,
};
