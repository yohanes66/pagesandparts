import { useState } from "react";
import { HealthBar } from "../../parts/health-bar";
import { art, control, type Demo } from "../demo-kit";

function Fight(props: { trail: number; shake: number }) {
  const [value, setValue] = useState(100);
  const [turn, setTurn] = useState(0);
  const hit = () => { setValue(Math.max(0, value - [18, 31, 12, 24][turn % 4])); setTurn(turn + 1); };
  return (
    <div className="demo-col">
      <HealthBar name="Bram" value={value} image={art("hero-knight")} {...props} />
      <div className="demo-pair"><button type="button" className="demo-btn" onClick={hit}>Take a hit</button><button type="button" className="demo-btn" onClick={() => setValue(Math.min(100, value + 35))}>Drink a potion</button></div>
    </div>
  );
}

export const demo: Demo = {
  tag: "HealthBar", fixed: ['name="Bram"', "value={health}", 'image="/knight.webp"'], size: [27, 15], easing: [0.5, 0, 0.2, 1],
  controls: { trail: control("Trail waits", 0, 1500, 50, 450, "ms"), shake: control("Shake", 0, 2, 0.1, 0.7, "em") },
  auto: async (h) => { for (let i = 0; i < 3; i++) { await h.click(".demo-btn"); await h.wait(1100); } await h.wait(600); await h.click(".demo-btn + .demo-btn"); await h.wait(1200); await h.click(".demo-btn + .demo-btn"); await h.wait(1500); },
  render: (v) => <Fight trail={v.trail} shake={v.shake} />,
};
