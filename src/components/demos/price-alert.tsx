import { PriceAlert } from "../../parts/price-alert";
import { control, usd, type Demo } from "../demo-kit";

const prices = [402, 409, 405, 418, 414, 426, 421, 415, 424, 432, 428, 437, 431, 425, 434, 430];

export const demo: Demo = {
  tag: "PriceAlert", fixed: ['label="Now"', "prices={prices}", "format={usd}", "onSet={saveAlert}"], size: [25, 19],
  controls: { snap: control("Snap", 1, 10, 1, 1, "$"), swing: control("Swing", 0, 50, 1, 22, "deg") },
  auto: async (h) => { await h.drag(".alert-line i", 0, 5.4, 1300); await h.wait(1300); await h.drag(".alert-line i", 0, -6.6, 1500); await h.wait(1400); await h.drag(".alert-line i", 0, 1.2, 500); await h.wait(1100); },
  render: (v) => <PriceAlert label="Now" prices={prices} format={usd} {...v} />,
};
