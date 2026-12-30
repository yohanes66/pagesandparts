import { WordOdds } from "../../parts/word-odds";
import { control, type Demo } from "../demo-kit";

const guesses: [string, number][][] = [
  [["The", 97], ["Our", 2]], [["soup", 91], ["broth", 6]], [["tastes", 84], ["is", 11]], [["of", 96], ["like", 3]], [["ginger", 48], ["lime", 27], ["lemongrass", 19]], [["and", 93], ["with", 5]],
  [["smoke,", 31], ["rain,", 24], ["coconut,", 22], ["home,", 9]], [["and", 72], ["so", 14]], [["it", 88], ["that", 7]], [["keeps", 54], ["makes", 29], ["leaves", 12]], [["you", 95], ["us", 3]], [["warm.", 66], ["awake.", 21], ["full.", 8]],
];

export const demo: Demo = {
  tag: "WordOdds", fixed: ["words={words}", "onPick={rewriteFrom}"], size: [29, 21], easing: [0.3, 1.35, 0.4, 1],
  controls: { below: control("Mark below", 0, 100, 5, 60, "%"), duration: control("Duration", 100, 1200, 20, 380, "ms") },
  auto: async (h) => { await h.click(".odds p > span:nth-child(7) button"); await h.wait(1200); await h.click(".odds li:nth-child(2) button"); await h.wait(1200); await h.click(".odds p > span:nth-child(5) button"); await h.wait(1200); await h.click(".odds li:nth-child(3) button"); await h.wait(1500); h.restart(); await h.wait(500); },
  render: (v) => <div style={{ height: "19em" }}><WordOdds words={guesses} {...v} /></div>,
};
