import { PlanPicker } from "../../parts/plan-picker";
import { control, type Demo } from "../demo-kit";

const plans = [{ name: "Starter", note: "For one person", month: 0, year: 0 }, { name: "Team", note: "Up to 10 seats", month: 24, year: 18 }, { name: "Business", note: "Roles and audit log", month: 60, year: 45 }];

export const demo: Demo = {
  tag: "PlanPicker", fixed: ["plans={plans}", "onChoose={checkout}"], size: [25, 25], easing: [0.3, 1.25, 0.4, 1],
  controls: { duration: control("Duration", 100, 1200, 20, 420, "ms"), bounce: control("Bounce", 1, 2.5, 0.05, 1.25, "") },
  auto: async (h) => { await h.click(".plans-term button:last-child"); await h.wait(1300); await h.click(".plans label:nth-child(3) input"); await h.wait(1100); await h.click(".plans-term button:first-child"); await h.wait(1200); await h.click(".plans label:nth-child(2) input"); await h.wait(1000); },
  render: (v) => <PlanPicker plans={plans} {...v} />,
};
