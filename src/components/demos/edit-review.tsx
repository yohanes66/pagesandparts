import { EditReview } from "../../parts/edit-review";
import { control, type Demo } from "../demo-kit";

const draft = ["We are ", { from: "very excited to be launching", to: "launching" }, " a new way to book a table. ", { from: "Utilise", to: "Use" }, " it on your phone, pick a time", { from: "", to: " and a chair" }, ", and we keep it for you", { from: " in a seamless manner", to: "" }, "."];

export const demo: Demo = {
  tag: "EditReview", fixed: ["parts={draft}", "onDone={save}"], size: [29, 19], easing: [0.3, 1, 0.35, 1],
  controls: { duration: control("Close up", 100, 1500, 20, 380, "ms"), pause: control("Pause", 0, 1500, 50, 300, "ms") },
  auto: async (h) => { await h.wait(500); for (const i of [3, 3, 2, 3]) { await h.click(`.edits-bar > :nth-child(${i})`); await h.wait(1100); } await h.wait(900); await h.click(".edits-bar > :last-child"); await h.wait(900); },
  render: (v) => <EditReview parts={draft} {...v} />,
};
