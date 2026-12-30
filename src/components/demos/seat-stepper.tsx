import { SeatStepper } from "../../parts/seat-stepper";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "SeatStepper", fixed: ["price={12}", "onChange={setSeats}"], size: [23, 18], easing: [0.3, 1.8, 0.4, 1],
  controls: { faces: control("Faces", 2, 6, 1, 6, ""), bounce: control("Bounce", 1, 3, 0.1, 1.8, "") },
  auto: async (h) => { for (let i = 0; i < 5; i++) { await h.click(".seats-step button:last-child"); await h.wait(180); } await h.wait(900); for (let i = 0; i < 5; i++) { await h.click(".seats-step button:first-child"); await h.wait(120); } await h.wait(900); },
  render: (v) => <SeatStepper price={12} {...v} />,
};
