import { FestiveButton } from "../../parts/festive-button";
import { control, icon, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "FestiveButton", fixed: ['color="#ffd400"', "onClick={play}"], size: [25, 18], easing: [0.3, 1.35, 0.4, 1],
  controls: { duration: control("Medal turn", 200, 2000, 20, 620, "ms"), depth: control("Depth", 0.1, 0.8, 0.05, 0.35, "em"), sparks: control("Sparks", 0, 30, 1, 12, "") },
  auto: async (h) => { for (const i of [1, 2, 3]) { await h.click(`.festive:nth-child(${i})`); await h.wait(1100); } },
  render: (v) => (
    <div className="demo-col">
      <FestiveButton {...v}>Start the quest</FestiveButton>
      <FestiveButton {...v} color="#2b2bff" textColor="#fff" emblem={icon("M7 4.5v15l12.5-7.5z")}>Watch the trailer</FestiveButton>
      <FestiveButton {...v} color="#d6105f" textColor="#fff" emblem={icon("M12 20.5S3 15 3 9a4.7 4.7 0 019-2 4.7 4.7 0 019 2c0 6-9 11.5-9 11.5z")}>Join the crew</FestiveButton>
    </div>
  ),
};
