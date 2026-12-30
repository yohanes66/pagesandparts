import { useEffect, useState } from "react";
import { UploadList } from "../../parts/upload-list";
import { control, type Demo } from "../demo-kit";

const papers = [["Brand book.pdf", "8.2 MB", 0.05], ["Lobby at night.png", "3.4 MB", 0.09], ["Guests 2026.csv", "640 KB", 0.16]] as const;
function Uploads(props: { glide: number; stagger: number }) {
  const [run, setRun] = useState(0);
  const [tick, setTick] = useState(0);
  const [mended, setMended] = useState<number | null>(null);
  const [gone, setGone] = useState<string[]>([]);
  // The first round starts a little way in, so there is something to see before you press the button.
  useEffect(() => { const timer = setInterval(() => setTick((n) => Math.min(80, n + 1)), 300); return () => clearInterval(timer); }, [run]);
  const files = papers.map(([name, size, speed], i) => {
    const drops = i === 1 && tick >= 7 && mended === null;
    return { id: name, name, size, failed: drops, progress: Math.min(1, i === 1 && tick >= 7 ? 0.63 + (mended === null ? 0 : (tick - mended) * speed) : tick * speed) };
  }).filter((f) => !gone.includes(f.id));
  return (
    <div className="demo-uploads">
      <UploadList key={run} files={files} onRetry={() => setMended(tick)} onRemove={(id) => setGone([...gone, id])} {...props} />
      <button type="button" className="demo-btn" onClick={() => { setRun(run + 1); setTick(0); setMended(null); setGone([]); }}>Upload again</button>
    </div>
  );
}

export const demo: Demo = {
  tag: "UploadList", fixed: ["files={files}", "onRetry={retry}", "onRemove={remove}"], size: [26, 24],
  controls: { glide: control("Glide", 0, 1500, 50, 450, "ms"), stagger: control("Stagger", 0, 300, 10, 70, "ms") },
  auto: async (h) => { await h.wait(3400); await h.click(".upload li:nth-child(2) button"); await h.wait(4200); await h.click(".demo-btn"); },
  render: (v) => <Uploads glide={v.glide} stagger={v.stagger} />,
};
