import { StickerPeel } from "../../parts/sticker-peel";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "StickerPeel", fixed: [], size: [32, 20],
  controls: { duration: control("Peel time", 200, 900, 50, 450, "ms") },
  auto: async (h,v) => {
    await h.click('.sp-slot[data-sticker="key"]'); await h.wait(850);
    await h.click('.sp-placed[data-sticker="key"]'); await h.wait(v.duration+900);
  },
  render: (v,_auto,gallery) => <StickerPeel duration={v.duration} compact={!!gallery}/>,
};
