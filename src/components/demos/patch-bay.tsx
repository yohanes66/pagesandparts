import { PatchBay } from "../../parts/patch-bay";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "PatchBay", fixed: ['initialConnections={[{ source: "events", destination: "inbox" }]}'], size: [23, 18],
  controls: { settle: control("Snap", 120, 700, 20, 360, "ms") },
  auto: async (h) => {
    await h.drag('.patch-source[data-port="files"]', 13, 0, 850); await h.wait(700);
    await h.click('.patch-source[data-port="forms"]'); await h.click('.patch-destination[data-port="sheets"]'); await h.wait(1100);
    h.restart(); await h.wait(750);
  },
  render: (v) => <PatchBay settle={v.settle} initialConnections={[{ source: "events", destination: "inbox" }]} />,
};
