import { Accordion } from "../../parts/accordion";
import { control, type Demo } from "../demo-kit";

const questions = [
  { title: "Can I use it at work?", text: "Yes. Everything here is MIT, so client work and paid products are fine." },
  { title: "Do I need to credit you?", text: "Not on your site. Just keep the licence with the code." },
  { title: "Does it need Tailwind?", text: "No. Each part is one React file and one plain CSS file." },
];

export const demo: Demo = {
  tag: "Accordion", fixed: ["items={questions}"], size: [25, 18], easing: [0.25, 1.15, 0.35, 1],
  controls: { duration: control("Duration", 150, 1200, 10, 420, "ms"), gap: control("Gap", 0, 1.6, 0.1, 0.6, "em") },
  auto: async (h) => { for (const i of [2, 3, 1]) { await h.click(`.acc-row:nth-child(${i}) button`); await h.wait(1500); } },
  render: (v) => <div style={{ height: "15.5em" }}><Accordion items={questions} {...v} /></div>,
};
