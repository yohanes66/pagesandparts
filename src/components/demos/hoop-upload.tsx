import { HoopUpload } from "../../parts/hoop-upload";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "HoopUpload", fixed: ['files={[{ name: "Court-side.png", size: "2.4 MB" }, { name: "Match-notes.pdf", size: "840 KB" }]}'], size: [25, 29], easing: [.3, .1, .5, .9],
  controls: { flightDuration: control("Flight", 250, 1200, 10, 540, "ms"), duration: control("Upload", 600, 2200, 100, 1400, "ms") },
  auto: async (h, v) => {
    const wait = Math.max(v.flightDuration, v.duration) + v.flightDuration * 750 / 540 + 550;
    await h.drag(".hoop-shot", 0, -3.5, 520); await h.wait(wait);
    await h.click(".hoop-reset"); await h.wait(550);
    await h.drag(".hoop-shot", 0, -5.2, 650); await h.wait(wait);
    h.restart(); await h.wait(800);
  },
  render: (v) => <HoopUpload files={[{ name: "Court-side.png", size: "2.4 MB" }, { name: "Match-notes.pdf", size: "840 KB" }]} flightDuration={v.flightDuration} duration={v.duration} />,
};
