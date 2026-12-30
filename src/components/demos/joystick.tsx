import { useEffect, useRef, useState } from "react";
import { Joystick } from "../../parts/joystick";
import { art, control, type Demo } from "../demo-kit";

/** A small meadow, so the stick has someone to move. */
function Meadow(props: { reach: number; springBack: number }) {
  const hero = useRef<HTMLImageElement>(null);
  const push = useRef({ x: 0, y: 0 });
  const [walking, setWalking] = useState(false);
  useEffect(() => {
    if (!walking) return;
    const el = hero.current!, field = el.parentElement!;
    const em = parseFloat(getComputedStyle(field).fontSize);
    let last = performance.now(), frame = 0;
    const step = (now: number) => {
      const far = ((now - last) / 1000) * 9;
      last = now;
      const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));
      const x = clamp(+(el.dataset.x ?? 15) + push.current.x * far, field.clientWidth / em - 4.5), y = clamp(+(el.dataset.y ?? 4) + push.current.y * far, field.clientHeight / em - 6.5);
      Object.assign(el.dataset, { x, y });
      el.style.translate = `${x}em ${y}em`;
      if (Math.abs(push.current.x) > 0.1) el.style.scale = `${Math.sign(push.current.x)} 1`;
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [walking]);
  return (
    <div className="demo-field">
      <img ref={hero} src={art("hero-ranger")} alt="" data-walking={walking || undefined} />
      <Joystick label="Move Wren" onMove={(x, y) => { push.current = { x, y }; setWalking(Boolean(x || y)); }} {...props} />
    </div>
  );
}

export const demo: Demo = {
  tag: "Joystick", fixed: ['label="Move"', "onMove={walk}"], size: [28, 19], easing: [0.3, 2.2, 0.4, 1],
  controls: { reach: control("Reach", 1, 3.5, 0.1, 2.4, "em"), springBack: control("Spring back", 0, 1500, 20, 420, "ms") },
  auto: async (h) => { await h.drag(".stick", -2.2, 0.9, 1000); await h.wait(700); await h.drag(".stick", 2.4, 0.8, 1100); await h.wait(700); await h.drag(".stick", 0.3, -2.4, 900); await h.wait(900); },
  render: (v) => <Meadow reach={v.reach} springBack={v.springBack} />,
};
