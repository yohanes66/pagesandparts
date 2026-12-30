import { ApprovalCard } from "../../parts/approval-card";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "ApprovalCard", fixed: ['question="Can I run this command?"', 'detail="git push origin main"', "onAnswer={reply}"], size: [28, 18.5], easing: [0.3, 1.6, 0.4, 1],
  controls: { wait: control("Refuse after", 3, 60, 1, 20, "s"), duration: control("Duration", 100, 1500, 20, 460, "ms") },
  auto: async (h) => { await h.wait(900); await h.click(".permit-actions button:last-child"); await h.wait(2300); h.restart(); await h.wait(900); await h.click(".permit-actions button:first-child"); await h.wait(2300); h.restart(); await h.wait(500); },
  render: (v) => <div style={{ display: "grid", alignContent: "center", height: "16.5em" }}><ApprovalCard question="Can I run this command?" detail="git push origin main" note="Everyone on the team will see the result." {...v} /></div>,
};
