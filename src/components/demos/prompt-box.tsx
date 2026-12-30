import { useEffect, useState } from "react";
import { PromptBox } from "../../parts/prompt-box";
import { control, type Demo } from "../demo-kit";

const ideas = ["Plan a weekend in Ubud", "Explain this error", "Name my café"];
function Asking(props: { duration: number; rows: number }) {
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!busy) return; const timer = setTimeout(() => setBusy(false), 2600); return () => clearTimeout(timer); }, [busy]);
  return <PromptBox ideas={ideas} busy={busy} onSend={() => setBusy(true)} onStop={() => setBusy(false)} {...props} />;
}

export const demo: Demo = {
  tag: "PromptBox", fixed: ["ideas={ideas}", "busy={isWriting}", "onSend={ask}", "onStop={stop}"], size: [29, 16], easing: [0.3, 1.2, 0.4, 1],
  controls: { duration: control("Duration", 100, 1200, 20, 280, "ms"), rows: control("Lines", 1, 6, 1, 5, "") },
  auto: async (h) => { await h.click(".talk-ideas button:nth-child(3)"); await h.wait(900); await h.click(".talk-send"); await h.wait(3200); await h.type(".talk textarea", "What is a good name"); await h.type(".talk textarea", "What is a good name for a café that only opens when it rains?", true); await h.wait(1100); await h.click(".talk-send"); await h.wait(1200); await h.click(".talk-send"); await h.wait(1000); },
  render: (v) => <div style={{ height: "14em", display: "grid", alignContent: "center" }}><Asking duration={v.duration} rows={v.rows} /></div>,
};
