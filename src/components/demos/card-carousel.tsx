import { CardCarousel } from "../../parts/card-carousel";
import { photo, control, type Demo } from "../demo-kit";

const products = [["perfume", "Sela No. 4"], ["rings", "Oma hoops"], ["serum", "Aurora serum"], ["gown", "Lune gown"], ["denim", "Hara denim"]].map(([p, label]) => ({ photo: photo(p), label }));

export const demo: Demo = {
  tag: "CardCarousel", fixed: ["items={products}"], size: [30, 21], easing: [0.25, 1.2, 0.4, 1],
  controls: { spread: control("Spread", 40, 120, 2, 72, "%"), angle: control("Angle", 0, 70, 2, 34, "deg") },
  auto: async (h) => { await h.drag(".carousel-stage", -9, 0, 600); await h.wait(1000); await h.drag(".carousel-stage", -9, 0, 600); await h.wait(1000); await h.drag(".carousel-stage", 18, 0, 800); await h.wait(1000); },
  render: (v) => <CardCarousel items={products} {...v} />,
};
