import { CopyButton } from "../../parts/copy-button";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "CopyButton", fixed: ['text="https://example.com"'], size: [13, 6.5],
  controls: { hold: control("Stay", 600, 4000, 100, 1600, "ms") },
  auto: async (h) => { await h.click(".copy"); await h.wait(2700); },
  // The self-playing version leaves your clipboard alone.
  render: (v, auto) => <CopyButton text="https://example.com" copy={auto ? () => {} : undefined} {...v} />,
};
