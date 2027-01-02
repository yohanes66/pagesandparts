import { PhotoZine, type ZinePage } from "../../parts/photo-zine";
import { photo, control, type Demo } from "../demo-kit";

const pages: ZinePage[] = [
  { layout: "editorial", image: photo("zine-train"), alt: "A railway beside the ocean at dusk", details: [{image:photo("zine-street"),alt:"Street on the way to the station"},{image:photo("zine-cafe"),alt:"A cafe window"}], },
  { layout: "cover", image: photo("zine-cliff"), alt: "Sunlit coastal cliffs and dark blue water", details: [{image:photo("zine-grass"),alt:"Coastal grass in afternoon light"}], },
  { layout: "photo", image: photo("zine-street"), alt: "Quiet street and a vending machine", },
  { layout: "editorial", image: photo("zine-cafe"), alt: "A cup on a cafe windowsill", details: [{image:photo("zine-rain"),alt:"Rain on a quiet street"}], },
  { layout: "editorial", image: photo("zine-rain"), alt: "A rain-soaked blue alley", details: [{image:photo("zine-street"),alt:"A quiet street after the rain"}], },
  { layout: "photo", image: photo("zine-grass"), alt: "Pampas grass by the sea", },
];
export const demo: Demo = {
  tag: "PhotoZine", fixed: ["pages={pages}"], size: [28, 18.5],
  controls: { duration: control("Turn time", 300, 1600, 50, 780, "ms"), curl: control("Paper flex", 20, 95, 5, 65, "deg") },
  auto: async (h, v) => {
    if (h.gallery) {
      // Show complete, unhurried turns, not a partial corner pull and snapback.
      for (const side of [".zine-right", ".zine-right", ".zine-left", ".zine-left"]) {
        await h.click(side);
        await h.wait(v.duration+650);
      }
      return;
    }
    await h.drag(".zine-right", -3, -5, 850); await h.wait(v.duration + 500);
    await h.drag(".zine-right", -19, 3, 1000); await h.wait(v.duration + 1100);
    await h.drag(".zine-right", -18, -1.8, 850); await h.wait(v.duration + 1400);
    await h.drag(".zine-left", 18, 1.8, 850); await h.wait(v.duration + 800);
    await h.drag(".zine-left", 18, 1.8, 850); await h.wait(v.duration + 1300);
  },
  render: (v, _auto, gallery) => <PhotoZine mesh={!gallery} preview={!!gallery} pages={pages} duration={v.duration} curl={v.curl}/>,
};
