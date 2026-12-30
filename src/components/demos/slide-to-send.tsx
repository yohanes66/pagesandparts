import { SlideToSend } from "../../parts/slide-to-send";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "SlideToSend", fixed: ["onSend={transfer}"], size: [24, 9], easing: [0.3, 1.35, 0.4, 1],
  controls: { threshold: control("Threshold", 50, 100, 1, 85, "%"), springBack: control("Spring back", 100, 1500, 20, 520, "ms") },
  auto: async (h) => { await h.drag(".send-thumb", 7, 0, 600); await h.wait(1000); await h.drag(".send-thumb", 17.5, 0, 1000); await h.wait(2000); h.restart(); await h.wait(700); },
  render: (v) => <SlideToSend {...v} />,
};
