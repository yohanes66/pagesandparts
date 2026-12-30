import { DateRange } from "../../parts/date-range";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "DateRange", fixed: ["month={new Date()}", "onChange={setRange}"], size: [23, 26], easing: [0.2, 0.9, 0.3, 1],
  controls: { duration: control("Follow", 0, 1000, 20, 260, "ms"), round: control("Round", 0, 1.2, 0.1, 1.2, "em") },
  auto: async (h) => { await h.drag(".dates-days button:nth-of-type(8)", 8.2, 2.4, 1100); await h.wait(1200); await h.drag(".dates-days button:nth-of-type(19)", 2.8, 2.4, 900); await h.wait(1300); await h.click(".dates-head button:last-child"); await h.wait(1300); await h.click(".dates-head button:first-child"); await h.wait(700); },
  render: (v) => <DateRange month={new Date(Date.UTC(2027, 1, 1))} {...v} />,
};
