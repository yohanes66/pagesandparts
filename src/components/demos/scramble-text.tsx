import { ScrambleText } from "../../parts/scramble-text";
import { control, Next, type Demo } from "../demo-kit";

const lines = [["GATE 14 OPEN", "Boarding starts in 5 minutes"], ["DENPASAR 21:40", "On time, window seat"], ["NOW BOARDING", "Rows 1 to 12"]];

export const demo: Demo = {
  tag: "ScrambleText", fixed: ["text={status}"], size: [23, 12.5],
  controls: { duration: control("Duration", 200, 3000, 50, 900, "ms") },
  auto: async (h) => { await h.click(".demo-btn"); await h.wait(2100); },
  render: (v) => <Next list={lines} label="Next announcement">{([line, note]) => <div className="demo-board"><ScrambleText text={line} {...v} /><span>{note}</span></div>}</Next>,
};
