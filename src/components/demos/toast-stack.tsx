import { useState } from "react";
import { ToastStack } from "../../parts/toast-stack";
import { control, icon, type Demo } from "../demo-kit";

const news = [
  ["Order placed", "Arrives on Friday", "#9be8c4", "M5 8h14l-1 12H6zM9 8V7a3 3 0 016 0v1"],
  ["New follower", "Laras started following you", "#a9d4ff", "M14 8a4 4 0 11-8 0 4 4 0 018 0zM3 20c0-3.5 3-5.5 7-5.5 2 0 3.7.5 5 1.5M18 14v6M15 17h6"],
  ["Payment received", "$340 from Oma Studio", "#ffc53d", "M3 7h18v11H3zM3 11h18M7 15h3"],
  ["Backup finished", "2,104 files are safe", "#c9bcff", "M7 18a4 4 0 01-.5-8A6 6 0 0118 9.5 4.3 4.3 0 0117.5 18zM9.5 13.5l2 2 3.5-3.5"],
];
const toast = (i: number) => { const [title, text, color, d] = news[i % news.length]; return { id: i, title, text, color, icon: icon(d) }; };
function Toasts(props: { peek: number; gap: number }) {
  const [list, setList] = useState([0, 1, 2].map(toast));
  const [next, setNext] = useState(3);
  return (
    <div className="demo-toasts">
      <ToastStack toasts={list} onDismiss={(id) => setList((now) => now.filter((t) => t.id !== id))} {...props} />
      <button type="button" className="demo-btn" onClick={() => { setList([...list, toast(next)].slice(-3)); setNext(next + 1); }}>Notify me</button>
    </div>
  );
}

export const demo: Demo = {
  tag: "ToastStack", fixed: ["toasts={toasts}", "onDismiss={dismiss}"], size: [25, 21], easing: [0.25, 1.2, 0.4, 1],
  controls: { peek: control("Peek", 0, 2, 0.1, 0.8, "em"), gap: control("Gap", 0, 2, 0.1, 0.6, "em") },
  auto: async (h) => { await h.click(".demo-btn"); await h.wait(1100); await h.hover(".toasts", [[0.5, 0.6], [0.6, 0.4]], 1500); await h.wait(500); await h.drag(".toasts li:last-child", 9, 0, 450); await h.wait(1100); },
  render: (v) => <Toasts peek={v.peek} gap={v.gap} />,
};
