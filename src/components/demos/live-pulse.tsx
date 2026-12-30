import { useEffect, useState } from "react";
import { LivePulse } from "../../parts/live-pulse";
import { control, type Demo } from "../demo-kit";

const beatAt = (id: number) => ({ id, value: Math.round(34 + 16 * Math.sin(id / 3) + 14 * Math.sin(id * 1.7)) });
function Live(props: { count: number; duration: number }) {
  const [last, setLast] = useState(40);
  useEffect(() => { const timer = setInterval(() => setLast((n) => n + 1), props.duration); return () => clearInterval(timer); }, [props.duration]);
  return <LivePulse label="On the site now" beats={Array.from({ length: 42 }, (_, i) => beatAt(last - 41 + i))} {...props} />;
}

export const demo: Demo = {
  tag: "LivePulse", fixed: ['label="On the site now"', "beats={beats}"], size: [27, 16.5],
  controls: { count: control("In view", 10, 40, 1, 24, ""), duration: control("Pace", 300, 2500, 50, 1000, "ms") },
  render: (v) => <Live count={v.count} duration={v.duration} />,
};
