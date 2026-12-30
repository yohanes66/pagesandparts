import { StreamText } from "../../parts/stream-text";
import { control, Next, type Demo } from "../demo-kit";

const chats = [
  ["Where should we eat on Friday?", "Try the rooftop at Kaia. It opens at six, the corner table has the best view, and they are kind about late arrivals."],
  ["What do I wear?", "Linen if it stays dry. Bring one warm layer, because the wind picks up after nine."],
];

export const demo: Demo = {
  tag: "StreamText", fixed: ["text={answer}"], size: [24, 20],
  controls: { pace: control("Pace", 10, 200, 5, 55, "ms"), blur: control("Blur", 0, 24, 1, 8, "px") },
  auto: async (h) => { await h.wait(2600); await h.click(".demo-btn"); await h.wait(900); },
  render: (v) => <Next list={chats} label="Ask something else">{([ask, answer], i) => <div className="demo-chat" key={i}><p className="demo-ask">{ask}</p><StreamText text={answer} {...v} /></div>}</Next>,
};
