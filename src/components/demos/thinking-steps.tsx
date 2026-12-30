import { useState } from "react";
import { ThinkingSteps } from "../../parts/thinking-steps";
import { control, useTicks, type Demo } from "../demo-kit";

const thoughts = [
  { title: "Reading the question", text: "Two people, one weekend, no car" },
  { title: "Checking the opening hours", text: "The temple closes at five on Sundays" },
  { title: "Comparing three routes", text: "The ridge walk is shorter and has shade" },
  { title: "Writing the plan" },
];
function Thinking(props: { duration: number; sweep: number }) {
  const [run, setRun] = useState(0);
  const at = useTicks(thoughts.length, 1500, run);
  return <div className="demo-thinking"><ThinkingSteps key={run} steps={thoughts} at={at} seconds={6} {...props} /><button type="button" className="demo-btn" onClick={() => setRun(run + 1)}>Think again</button></div>;
}

export const demo: Demo = {
  tag: "ThinkingSteps", fixed: ["steps={steps}", "at={current}", "seconds={6}"], size: [27, 24], easing: [0.3, 1.05, 0.35, 1],
  controls: { duration: control("Duration", 100, 1500, 20, 420, "ms"), sweep: control("Light", 600, 4000, 100, 1700, "ms") },
  auto: async (h) => { await h.wait(7200); await h.click(".think > button"); await h.wait(1800); await h.click(".demo-btn"); },
  render: (v) => <Thinking duration={v.duration} sweep={v.sweep} />,
};
