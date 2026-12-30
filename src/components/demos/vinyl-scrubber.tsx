import { VinylScrubber } from "../../parts/vinyl-scrubber";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "VinylScrubber", fixed: ['title="Studio take"', 'subtitle="FIELD NOTES / 01"', 'duration={186}', 'initialTime={42}'], size: [23, 19],
  controls: { secondsPerTurn: control("Seek per turn", 12, 120, 6, 48, "s") },
  auto: async (h) => { await h.click(".vinyl-play"); await h.wait(1200); await h.drag(".vinyl-disc", 4.5, -1.8, 900); await h.wait(1200); h.restart(); await h.wait(800); },
  render: (v) => <VinylScrubber title="Studio take" subtitle="FIELD NOTES / 01" duration={186} initialTime={42} secondsPerTurn={v.secondsPerTurn} />,
};
