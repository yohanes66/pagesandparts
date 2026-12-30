import { useEffect, useState } from "react";
import { BotCompanion } from "../../parts/bot-companion";
import { control, poses, type Demo } from "../demo-kit";

const lineOf = {
  hello: ["idle", "Hi, I am Pip. Ask me something, or poke me."],
  think: ["think", ""],
  answer: ["idle", "Three trains go today. The 16:20 is the quiet one, so I kept two seats for you."],
  thanks: ["happy", "Any time!"],
  oops: ["oops", "That did not work. Shall I try it again?"],
  sleep: ["sleep", ""],
} as const;
function Pal(props: { pace: number; bounce: number }) {
  const [now, setNow] = useState<keyof typeof lineOf>("hello");
  useEffect(() => {
    if (now === "sleep") return;
    // Left alone for a while, it falls asleep.
    const timer = setTimeout(() => setNow(now === "think" ? "answer" : "sleep"), now === "think" ? 1700 : 14000);
    return () => clearTimeout(timer);
  }, [now]);
  const [mood, says] = lineOf[now];
  return (
    <div className="demo-col">
      <BotCompanion name="Pip" poses={poses} mood={mood} says={says} onPoke={() => setNow(now === "sleep" ? "hello" : "thanks")} {...props} />
      <div className="demo-moods"><button type="button" onClick={() => setNow("think")}>Ask it</button><button type="button" onClick={() => setNow("thanks")}>Say thanks</button><button type="button" onClick={() => setNow("oops")}>Break it</button><button type="button" onClick={() => setNow("sleep")}>Good night</button></div>
    </div>
  );
}

export const demo: Demo = {
  tag: "BotCompanion", fixed: ['name="Pip"', "poses={poses}", "mood={mood}", "says={answer}", "onPoke={cheer}"], size: [31, 21], easing: [0.3, 1.3, 0.4, 1],
  controls: { pace: control("Words", 40, 400, 10, 130, "ms"), bounce: control("Bounce", 0, 0.4, 0.02, 0.14, "") },
  auto: async (h) => { await h.wait(1800); await h.click(".demo-moods button:nth-child(1)"); await h.wait(5200); await h.click(".pal > button"); await h.wait(2300); await h.click(".demo-moods button:nth-child(3)"); await h.wait(2800); await h.click(".demo-moods button:nth-child(4)"); await h.wait(3000); await h.click(".pal > button"); },
  render: (v) => <Pal pace={v.pace} bounce={v.bounce} />,
};
