import { ElasticTabs } from "../../parts/elastic-tabs";
import { photo, control, type Demo } from "../demo-kit";

const tabs = [["Rooms", "bathroom", "The garden suite", "2 guests, 48 m²"], ["Dining", "rooftop", "Kaia rooftop", "Dinner from 6 pm"], ["Spa", "corridor", "Stone bath", "60 minutes"]].map(([label, p, title, text]) => ({
  label,
  panel: <div className="demo-tab"><img src={photo(p)} alt="" /><div><b>{title}</b><span>{text}</span></div></div>,
}));

export const demo: Demo = {
  tag: "ElasticTabs", fixed: ["tabs={tabs}"], size: [24, 14], easing: [0.3, 1.2, 0.4, 1],
  controls: { duration: control("Duration", 100, 900, 20, 260, "ms"), stretch: control("Stretch", 1, 4, 0.1, 1.9, "x") },
  auto: async (h) => { for (const i of [3, 2, 1]) { await h.click(`[role=tab]:nth-child(${i})`); await h.wait(1200); } },
  render: (v) => <ElasticTabs tabs={tabs} {...v} />,
};
