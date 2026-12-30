import { useState } from "react";
import { StatusPill } from "../../parts/status-pill";
import { control, type Demo } from "../demo-kit";

const labels = { idle: "Ready to publish", loading: "Publishing", done: "Live on yoursite.com", failed: "Could not connect" };
function Pill(props: { duration: number; bounce: number }) {
  const [[state, tries], set] = useState<[keyof typeof labels, number]>(["idle", 0]);
  const run = () => {
    set(["loading", tries + 1]);
    // Every third try fails, so you get to see that one too.
    setTimeout(() => set([(tries + 1) % 3 ? "done" : "failed", tries + 1]), 1500);
  };
  return <div className="demo-col"><StatusPill state={state} labels={labels} {...props} /><button type="button" className="demo-btn" disabled={state === "loading"} onClick={run}>{state === "failed" ? "Try again" : "Publish"}</button></div>;
}

export const demo: Demo = {
  tag: "StatusPill", fixed: ["state={state}", "labels={labels}"], size: [18, 10], easing: [0.3, 1.5, 0.4, 1],
  controls: { duration: control("Duration", 150, 1500, 10, 520, "ms"), bounce: control("Bounce", 1, 3, 0.1, 1.5, "") },
  auto: async (h) => { await h.click(".demo-btn"); await h.wait(3600); },
  render: (v) => <Pill duration={v.duration} bounce={v.bounce} />,
};
