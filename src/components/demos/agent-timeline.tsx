import { useState } from "react";
import { AgentTimeline } from "../../parts/agent-timeline";
import { control, useTicks, type Demo } from "../demo-kit";

const calls = [
  { name: "Read the brief", from: 0, to: 1.1, color: "#a9d4ff", text: "Two pages, one deadline, no budget" },
  { name: "Search flights", from: 0.8, to: 4.6, color: "#ffc53d", text: "14 found, 3 of them direct" },
  { name: "Search hotels", from: 0.8, to: 3.4, color: "#ff9b7d", text: "Kaia has a room for both nights" },
  { name: "Check calendar", from: 1.3, to: 2.2, color: "#c9bcff", text: "Friday is free after three" },
  { name: "Write the plan", from: 4.7, to: 6.4, color: "#9be8c4", text: "Leaves Friday 16:20, back on Sunday" },
];
function Agent(props: { glide: number; gap: number }) {
  const [run, setRun] = useState(0);
  const now = useTicks(Math.ceil(6400 / props.glide), props.glide, run) * props.glide / 1000;
  return <div className="demo-col"><AgentTimeline label="Weekend trip" calls={calls} now={Math.min(6.4, now)} {...props} /><button type="button" className="demo-btn" onClick={() => setRun(run + 1)}>Run again</button></div>;
}

export const demo: Demo = {
  tag: "AgentTimeline", fixed: ['label="Weekend trip"', "calls={calls}", "now={seconds}"], size: [31, 28],
  controls: { glide: control("Update", 50, 1000, 50, 100, "ms"), gap: control("Gap", 0, 1.2, 0.1, 0.5, "em") },
  auto: async (h) => { await h.wait(6600); for (const i of [2, 3]) { await h.click(`.lanes li:nth-child(${i}) button`); await h.wait(1100); } await h.click(".demo-btn"); },
  render: (v) => <Agent glide={v.glide} gap={v.gap} />,
};
