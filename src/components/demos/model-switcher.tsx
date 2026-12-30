import { ModelSwitcher, type ModelOption } from "../../parts/model-switcher";
import { control, type Demo } from "../demo-kit";

// Illustrative sample models, not a live provider catalog.
const models: ModelOption[] = [
  { id: "astra", name: "Astra 6.3", description: "Everyday tasks & tools", tag: "Balanced", glyph: "orbit", tone: "slate" },
  { id: "opus", name: "Opus 5.6", description: "Complex problems & analysis", tag: "Deep", glyph: "weave", tone: "violet" },
  { id: "nova", name: "Nova 3.1", description: "Quick replies & edits", tag: "Fast", glyph: "flash", tone: "amber" },
  { id: "relay", name: "Relay 2.4", description: "Debugging & agent tasks", tag: "Code", glyph: "code", tone: "teal" },
];

export const demo: Demo = {
  tag: "ModelSwitcher", fixed: ["items={models}", 'defaultValue="astra"', 'menuLabel="Sample models"', "defaultOpen", "onChange={selectModel}"],
  size: [23, 19.8], easing: [0.22, 0.7, 0.28, 1],
  controls: {
    duration: control("Duration", 100, 800, 20, 280, "ms"),
    stagger: control("Row delay", 0, 100, 5, 35, "ms"),
  },
  auto: async (h, v) => {
    for (const id of ["opus", "nova", "relay", "astra"]) {
      await h.wait(900);
      await h.click(`.model-option[data-model="${id}"]`);
      await h.wait(Math.max(v.duration, 800));
      await h.click(".model-trigger");
      await h.wait(v.duration + v.stagger * 4);
    }
  },
  render: (v) => <div style={{ height: "19.8em" }}><ModelSwitcher items={models} defaultValue="astra" menuLabel="Sample models" defaultOpen {...v} /></div>,
};
