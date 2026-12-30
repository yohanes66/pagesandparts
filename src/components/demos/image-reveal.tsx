import { useState } from "react";
import { ImageReveal } from "../../parts/image-reveal";
import { photo, control, useTicks, type Demo } from "../demo-kit";

function Painting(props: { columns: number; blur: number }) {
  const [run, setRun] = useState(0);
  const tick = useTicks(40, 110, run);
  const [name, alt] = ([["rooftop", "A rooftop bar at dusk"], ["lounge", "A hotel lounge with deep chairs"], ["bathroom", "A stone bath with morning light"]] as const)[run % 3];
  return <div className="demo-col"><ImageReveal key={run} src={photo(name)} alt={alt} progress={tick / 40} {...props} /><button type="button" className="demo-btn" onClick={() => setRun(run + 1)}>Another one</button></div>;
}

export const demo: Demo = {
  tag: "ImageReveal", fixed: ["src={partial}", 'alt="A rooftop bar at dusk"', "progress={progress}"], size: [26, 24], easing: [0.3, 1.1, 0.4, 1],
  controls: { columns: control("Squares", 4, 20, 4, 12, ""), blur: control("Blur", 0, 40, 1, 18, "px") },
  auto: async (h) => { await h.wait(6000); await h.click(".demo-btn"); },
  render: (v) => <Painting columns={v.columns} blur={v.blur} />,
};
