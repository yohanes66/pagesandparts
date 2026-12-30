import { FilterTokens } from "../../parts/filter-tokens";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "FilterTokens", fixed: ["fields={fields}", "onChange={setFilters}"], size: [27, 14.5], easing: [0.3, 1.4, 0.4, 1],
  controls: { duration: control("Duration", 100, 1200, 20, 320, "ms"), bounce: control("Bounce", 1, 3, 0.1, 1.4, "") },
  auto: async (h) => { await h.click(".tokens-add"); await h.wait(700); await h.click(".tokens-menu button:nth-child(1)"); await h.wait(700); await h.click(".tokens-one:nth-child(1) button:first-child"); await h.wait(700); await h.click(".tokens-add"); await h.wait(600); await h.click(".tokens-menu button:nth-child(1)"); await h.wait(1000); await h.click(".tokens-one:nth-child(1) button:last-child"); await h.wait(1000); h.restart(); await h.wait(500); },
  render: (v) => <div style={{ width: "26em", height: "13em" }}><FilterTokens fields={{ Status: ["Active", "Trial", "Paused"], Plan: ["Team", "Business", "Starter"], Country: ["Indonesia", "Japan", "Kenya"] }} value={{ Status: "Active" }} {...v} /></div>,
};
