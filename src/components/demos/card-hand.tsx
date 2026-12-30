import { CardHand } from "../../parts/card-hand";
import { art, control, rare, type Demo } from "../demo-kit";

const deck = [["sword", "Quick cut", 1, "Deal 6 damage", rare.legend], ["shield", "Hold firm", 1, "Block the next 8", rare.common], ["potion", "Deep breath", 2, "Heal 5 and draw", rare.rare], ["scroll", "Read ahead", 0, "See three cards", rare.common], ["gem", "Last resort", 3, "Deal 20, lose 5", rare.epic]].map(([image, name, cost, text, color]) => ({ id: String(image), name: String(name), cost: +cost, text: String(text), color: String(color), image: art(String(image)) }));

export const demo: Demo = {
  tag: "CardHand", fixed: ["cards={cards}", "onPlay={play}"], size: [31, 25], easing: [0.25, 1.2, 0.4, 1],
  controls: { fan: control("Fan", 0, 14, 0.5, 8, "deg"), lift: control("Lift", 0, 5, 0.1, 2.6, "em") },
  auto: async (h) => { for (const i of [2, 3, 5]) await h.hover(`.hand > button:nth-of-type(${i})`, [[0.5, 0.4], [0.55, 0.45]], 450); await h.drag(".hand > button:nth-of-type(3)", 0, -9, 700); await h.wait(900); await h.click(".hand > button:nth-of-type(1)"); await h.wait(700); await h.click(".hand > button:nth-of-type(4)"); await h.wait(1300); h.restart(); await h.wait(500); },
  render: (v) => <CardHand cards={deck} {...v} />,
};
