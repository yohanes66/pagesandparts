import { SetupList } from "../../parts/setup-list";
import { control, type Demo } from "../demo-kit";

const setup = [
  { id: "team", title: "Name your workspace", text: "People see it in every invite.", action: "Use Oma Studio" },
  { id: "invite", title: "Invite two teammates", text: "It is more useful with company.", action: "Send the invites" },
  { id: "data", title: "Connect your data", text: "Pick a source. You can add more later.", action: "Connect" },
];

export const demo: Demo = {
  tag: "SetupList", fixed: ['title="Get started"', "steps={steps}", "onDone={save}"], size: [25, 24], easing: [0.3, 1.05, 0.35, 1],
  controls: { duration: control("Duration", 100, 1200, 20, 420, "ms"), pause: control("Pause", 0, 1500, 50, 350, "ms") },
  auto: async (h) => { for (const i of [1, 2, 3]) { await h.click(`.setup li:nth-child(${i}) > div button`); await h.wait(1500); } await h.wait(900); h.restart(); await h.wait(700); },
  render: (v) => <div style={{ height: "22em" }}><SetupList title="Get started" steps={setup} {...v} /></div>,
};
