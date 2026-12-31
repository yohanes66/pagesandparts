import { PhotoZine, type ZinePage } from "../../parts/photo-zine";
import { photo, control, type Demo } from "../demo-kit";

const pages: ZinePage[] = [
  { layout: "editorial", kicker: "Field notes / 01", title: "Somewhere\nby the sea.", image: photo("zine-train"), alt: "A railway beside the ocean at dusk", caption: "A quiet collection of places between the station and the sea." },
  { layout: "cover", kicker: "A photographic journal · Vol. 01", title: "Tidal\nnotes", image: photo("zine-cliff"), alt: "Sunlit coastal cliffs and dark blue water", caption: "Coastlines, small towns & passing light." },
  { layout: "photo", kicker: "02 / Passing through", image: photo("zine-street"), alt: "Quiet street and a vending machine", caption: "The small hours, before the streets get busy." },
  { layout: "editorial", kicker: "03 / Still life", title: "An afternoon\nwith no plans.", image: photo("zine-cafe"), alt: "A cup on a cafe windowsill", caption: "A pause worth keeping." },
  { layout: "editorial", kicker: "04 / Weather", title: "After the rain.", image: photo("zine-rain"), alt: "A rain-soaked blue alley", caption: "Everything takes on a different colour." },
  { layout: "photo", kicker: "05 / The way home", image: photo("zine-grass"), alt: "Pampas grass by the sea", caption: "The wind carried the sound of the water." },
];
export const demo: Demo = {
  tag: "PhotoZine", fixed: ["pages={pages}"], size: [25.5, 20.8],
  controls: { duration: control("Turn time", 300, 1600, 50, 780, "ms"), curl: control("Paper flex", 20, 95, 5, 65, "deg") },
  auto: async (h, v) => {
    await h.drag(".zine-right", -3, -5, 850); await h.wait(v.duration + 500);
    await h.drag(".zine-right", -19, 3, 1000); await h.wait(v.duration + 1100);
    await h.drag(".zine-right", -18, -1.8, 850); await h.wait(v.duration + 1400);
    await h.drag(".zine-left", 18, 1.8, 850); await h.wait(v.duration + 800);
    await h.drag(".zine-left", 18, 1.8, 850); await h.wait(v.duration + 1300);
  },
  render: (v) => <PhotoZine pages={pages} duration={v.duration} curl={v.curl}/>,
};
