import { useEffect, useState } from "react";
import { VoiceOrb } from "../../parts/voice-orb";
import { control, type Demo } from "../demo-kit";

function Voice(props: { bars: number; reach: number }) {
  const [state, setState] = useState<Parameters<typeof VoiceOrb>[0]["state"]>("idle");
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (state === "idle") return;
    const [next, ms] = ({ listening: ["thinking", 3200], thinking: ["speaking", 1700], speaking: ["idle", 3400] } as const)[state];
    const end = setTimeout(() => setState(next), ms), talk = setInterval(() => setBeat((n) => n + 1), 100);
    return () => { clearTimeout(end); clearInterval(talk); };
  }, [state]);
  // Words with gaps between them, instead of a microphone.
  const level = Math.max(0.06, Math.abs(Math.sin(beat * 0.9) * Math.cos(beat * 0.23)) * (beat % 11 > 8 ? 0.2 : 1));
  return <VoiceOrb state={state} level={level} onPress={() => setState(state === "idle" ? "listening" : state === "listening" ? "thinking" : "idle")} {...props} />;
}

export const demo: Demo = {
  tag: "VoiceOrb", fixed: ["state={state}", "level={volume}", "onPress={next}"], size: [20, 21.5],
  controls: { bars: control("Bars", 12, 96, 4, 48, ""), reach: control("Reach", 1, 4, 0.1, 3, "em") },
  auto: async (h) => { await h.click(".orb button"); await h.wait(9600); },
  render: (v) => <Voice bars={v.bars} reach={v.reach} />,
};
