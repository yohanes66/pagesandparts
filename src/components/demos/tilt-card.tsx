import type { CSSProperties } from "react";
import { TiltCard } from "../../parts/tilt-card";
import cardFoil from "../../assets/textures/card-cobalt-a-foil.webp";
import cardSurface from "../../assets/textures/card-cobalt-a.webp";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "TiltCard", fixed: ["front={<Front />}", "back={<Back />}"], size: [25, 17.5],
  controls: { tilt: control("Tilt", 0, 35, 1, 16, "deg"), shine: control("Shine", 0, 1, 0.05, 0.55, ""), foil: control("Foil", 0, 1, 0.05, 0.6, "") },
  auto: async (h) => { await h.hover(".tilt", [[0.2, 0.25], [0.85, 0.2], [0.8, 0.85], [0.2, 0.8], [0.5, 0.5]], 2600, true); await h.click(".tilt"); await h.wait(700); await h.hover(".tilt", [[0.5, 0.5], [0.85, 0.3], [0.2, 0.7]], 1500); await h.click(".tilt"); await h.wait(1100); },
  // The only part with a printed surface: here the card is the subject. Parts you read from stay plain.
  render: (v) => (
    <div style={{ "--texture": `url(${cardSurface.src})`, "--foil-map": `url(${cardFoil.src})` } as CSSProperties}>
      <TiltCard
        front={<span className="demo-pay"><i className="demo-chip" /><span>Kaia</span><b>4921 08•• •••• 3310</b><span className="demo-rings"><i /><i /></span></span>}
        back={<span className="demo-back"><span>Maya Putri <b>427</b></span></span>}
        {...v}
      />
    </div>
  ),
};
