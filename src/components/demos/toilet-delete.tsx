import { ToiletDelete } from "../../parts/toilet-delete";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "ToiletDelete", fixed: ['files={[{ name: "Draft.pdf", size: "840 KB" }, { name: "Old-layout.png", size: "2.4 MB" }, { name: "Notes.txt", size: "12 KB" }]}'], size: [25.5, 33],
  controls: { duration: control("Flush", 900, 2800, 100, 1700, "ms") },
  auto: async (h, v) => {
    await h.drag(".td-queue li:nth-child(1) .td-file-stage", 1, 16.2, 850); await h.wait(550);
    await h.click(".td-queue li:nth-child(2) .td-file-stage"); await h.wait(550);
    await h.click(".td-flush"); await h.wait(v.duration + 800);
    await h.click(".td-undo"); await h.wait(1200); h.restart(); await h.wait(500);
  },
  render: (v) => <ToiletDelete files={[{ name: "Draft.pdf", size: "840 KB" }, { name: "Old-layout.png", size: "2.4 MB" }, { name: "Notes.txt", size: "12 KB" }]} duration={v.duration} />,
};
