import { ElasticSlider } from "../../parts/elastic-slider";
import { control, usd, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "ElasticSlider", fixed: ['label="Nightly budget"', "max={600}", "start={220}", "format={usd}"], size: [24, 13], easing: [0.25, 2.6, 0.4, 0.9],
  controls: { lean: control("Lean", 0, 70, 2, 32, "deg") },
  auto: async (h) => { await h.slide("input", 520, 650); await h.wait(900); await h.slide("input", 90, 650); await h.wait(900); await h.slide("input", 300, 450); await h.wait(1000); },
  render: (v) => <ElasticSlider label="Nightly budget" max={600} start={220} format={usd} {...v} />,
};
