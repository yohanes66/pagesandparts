import { ChatLauncher } from "../../parts/chat-launcher";
import { control, poses, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "ChatLauncher", fixed: ['name="Pip"', "poses={poses}", 'greeting="Hi, I am Pip."', "replies={replies}", "onAsk={ask}"], size: [24, 33], easing: [0.25, 1.25, 0.4, 1],
  controls: { peek: control("Peek", 4, 9, 0.1, 8, "em"), delay: control("Thinks for", 200, 4000, 100, 1300, "ms") },
  auto: async (h) => { await h.hover(".helper-corner button", [[0.4, 0.4], [0.6, 0.5]], 700, true); await h.click(".helper-corner button"); await h.wait(1500); await h.click(".helper-asks button:nth-child(1)"); await h.wait(3000); await h.click(".helper-asks button:nth-child(2)"); await h.wait(3000); await h.click(".helper-corner button"); await h.wait(700); h.restart(); await h.wait(200); },
  render: (v) => <ChatLauncher name="Pip" poses={poses} greeting="Hi, I am Pip. What can I do for you?" replies={[{ ask: "Where is my order?", answer: "On a bike, eight minutes away." }, { ask: "Can I change it?", answer: "Until it leaves the kitchen, yes." }]} {...v} />,
};
