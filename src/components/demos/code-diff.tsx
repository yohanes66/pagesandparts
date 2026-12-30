import { CodeDiff, type DiffHunk } from "../../parts/code-diff";
import { control, type Demo } from "../demo-kit";

const hunks: DiffHunk[] = [
  {
    id: "format",
    title: "Format currency",
    oldStart: 8,
    newStart: 8,
    lines: [
      { kind: "context", text: "function formatPrice(amount: number) {" },
      { kind: "remove", text: '  return "$" + amount;' },
      { kind: "add", text: "  return new Intl.NumberFormat(" },
      { kind: "add", text: '    "en-US", options' },
      { kind: "add", text: "  ).format(amount);" },
      { kind: "context", text: "}" },
    ],
  },
  {
    id: "rounding",
    title: "Round totals",
    oldStart: 21,
    newStart: 23,
    lines: [
      { kind: "context", text: "function total(value: number) {" },
      { kind: "remove", text: "  return value;" },
      { kind: "add", text: "  return Math.round(value * 100) / 100;" },
      { kind: "context", text: "}" },
    ],
  },
];

export const demo: Demo = {
  tag: "CodeDiff",
  fixed: ['file="src/lib/price.ts"', "hunks={hunks}", "onReview={setDecisions}"],
  size: [33, 23],
  easing: [.22, .85, .32, 1],
  controls: {
    duration: control("Expand duration", 100, 850, 10, 330, "ms"),
    lineHeight: control("Line height", 1.4, 2.2, .1, 1.8, "em"),
  },
  auto: async (h) => {
    await h.wait(700);
    await h.click(".cd-hunk:nth-child(1) .cd-accept");
    await h.wait(900);
    await h.click(".cd-hunk:nth-child(2) .cd-toggle");
    await h.wait(650);
    await h.click(".cd-hunk:nth-child(2) .cd-reject");
    await h.wait(1300);
    await h.click(".cd-reset");
    await h.wait(800);
  },
  render: v => <CodeDiff file="src/lib/price.ts" hunks={hunks} duration={v.duration} lineHeight={v.lineHeight}/>,
};
