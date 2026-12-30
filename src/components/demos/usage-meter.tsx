import { UsageMeter } from "../../parts/usage-meter";
import { control, Next, type Demo } from "../demo-kit";

const storage = [[18, 9, 5], [31, 17, 8], [46, 24, 11], [58, 34, 16]].map((row) => [["Images", "#2b3bff"], ["Videos", "#ff7a59"], ["Backups", "#9be8c4"]].map(([name, color], i) => ({ name, color, value: row[i] })));

export const demo: Demo = {
  tag: "UsageMeter", fixed: ['label="Storage"', "parts={parts}", "limit={100}", "format={gb}"], size: [26, 24], easing: [0.3, 1.1, 0.35, 1],
  controls: { warn: control("Warn at", 40, 100, 5, 80, "%"), duration: control("Fill", 100, 2000, 50, 700, "ms") },
  auto: async (h) => { await h.click(".demo-btn"); await h.wait(1900); },
  render: (v) => <div style={{ display: "grid", alignContent: "center", height: "22em" }}><Next list={storage} label="Next month">{(row) => <UsageMeter label="Storage" parts={row} limit={100} format={(n) => `${n} GB`} {...v}><button type="button">Upgrade</button></UsageMeter>}</Next></div>,
};
