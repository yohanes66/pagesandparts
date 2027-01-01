import { PaperShredder } from "../../parts/paper-shredder";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "PaperShredder", fixed: ['filename="Project brief.pdf"'], size: [23, 24],
  controls: { duration: control("Shred", 750, 2200, 50, 1450, "ms") },
  auto: async (h) => { await h.drag(".ps-sheet", 0, 2.3, 650); await h.wait(1750); await h.click(".ps-action"); await h.wait(1100); h.restart(); await h.wait(500); },
  render: (v) => <PaperShredder filename="Project brief.pdf" duration={v.duration} />,
};
