import { HourglassLoader } from "../../parts/hourglass-loader";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "HourglassLoader", fixed: ['label="Loading"'], size: [21, 24],
  controls: { duration: control("Pour time", 2500, 12000, 500, 6500, "ms") },
  // The loader animates itself continuously. No simulated clicks.
  render: (v) => <HourglassLoader label="Loading" duration={v.duration} />,
};
