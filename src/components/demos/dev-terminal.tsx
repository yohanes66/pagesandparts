import { DevTerminal } from "../../parts/dev-terminal";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "DevTerminal", fixed: ['project="studio"', 'initialCommand="npm run dev"'], size: [30, 20],
  controls: { lineDelay: control("Output interval", 0, 350, 10, 110, "ms") },
  auto: async (h, v) => {
    await h.wait(900);
    await h.type(".dev-terminal-input", "npm test");
    await h.click(".dev-terminal-run");
    await h.wait(7 * v.lineDelay + 800);
    await h.click(".dev-terminal-clear");
    await h.type(".dev-terminal-input", "npm run build");
    await h.click(".dev-terminal-run");
    await h.wait(5 * v.lineDelay + 1000);
    h.restart();
    await h.wait(250);
  },
  render: (v) => <DevTerminal project="studio" initialCommand="npm run dev" lineDelay={v.lineDelay} />,
};
