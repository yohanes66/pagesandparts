import { useState } from "react";
import { SaveBar } from "../../parts/save-bar";
import { control, icon, type Demo } from "../demo-kit";

function Settings(props: { shake: number; stay: number }) {
  const saved = { mail: true, weekly: false, sound: true };
  const [was, setWas] = useState(saved);
  const [now, setNow] = useState(saved);
  const [nudge, setNudge] = useState(0);
  const keys = Object.keys(saved) as (keyof typeof saved)[];
  const changes = keys.filter((k) => was[k] !== now[k]).length;
  return (
    <div className="demo-settings">
      <button type="button" onClick={() => changes && setNudge(nudge + 1)}>{icon("M14.5 6l-6 6 6 6")}Back</button>
      {([["mail", "Email me about replies"], ["weekly", "Weekly summary"], ["sound", "Play sounds"]] as const).map(([key, label]) => <label key={key}>{label}<input type="checkbox" role="switch" checked={now[key]} onChange={() => setNow({ ...now, [key]: !now[key] })} /></label>)}
      <SaveBar changes={changes} nudge={nudge} onReset={() => setNow(was)} onSave={() => new Promise<void>((done) => setTimeout(() => { setWas(now); done(); }, 900))} {...props} />
    </div>
  );
}

export const demo: Demo = {
  tag: "SaveBar", fixed: ["changes={changes}", "nudge={triedToLeave}", "onSave={save}", "onReset={reset}"], size: [25, 19.5], easing: [0.3, 1.3, 0.4, 1],
  controls: { shake: control("Shake", 0, 2, 0.1, 0.7, "em"), stay: control("Stay", 400, 4000, 100, 1400, "ms") },
  auto: async (h) => { await h.click(".demo-settings label:nth-of-type(2) input"); await h.wait(900); await h.click(".demo-settings label:nth-of-type(3) input"); await h.wait(800); await h.click(".demo-settings > button"); await h.wait(1200); await h.click(".save-actions button:last-child"); await h.wait(3600); },
  render: (v) => <Settings shake={v.shake} stay={v.stay} />,
};
