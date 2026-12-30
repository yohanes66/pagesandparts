import { HoldButton } from "../../parts/hold-button";
import { control, type Demo } from "../demo-kit";

export const demo: Demo = {
  tag: "HoldButton", fixed: ["onConfirm={placeOrder}"], size: [19, 9], easing: [0.35, 0, 0.35, 1],
  controls: { duration: control("Fill", 300, 2000, 50, 900, "ms"), springBack: control("Spring back", 0, 1000, 20, 240, "ms"), radius: control("Radius", 0, 48, 2, 48, "px") },
  auto: async (h) => { await h.hold(".hold", 450); await h.wait(900); await h.hold(".hold", 1300); await h.wait(1300); h.restart(); await h.wait(500); },
  render: (v) => <HoldButton {...v} />,
};
