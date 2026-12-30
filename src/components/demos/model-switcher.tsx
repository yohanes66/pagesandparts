import { useState } from "react";
import { ModelSwitcher, type ModelOption } from "../../parts/model-switcher";
import { control, type Demo } from "../demo-kit";

// Published model names (December 2026); this is a local interface demo,
// not an integration or an indication of entitlement on any provider plan.
// Brand marks are official provider assets, separate from the MIT component.
const openai = <img src="/client-icons/openai-blossom.svg" data-mark="padded" alt="" />;
const claude = <img src="/client-icons/claude-logo.svg" alt="" />;
const models: ModelOption[] = [
  { id: "astra", name: "GPT-6.3 Astra", provider: "OpenAI", description: "Complex coding & research", tag: "Reasoning", icon: openai },
  { id: "opus", name: "Claude Opus 5.6", provider: "Claude", description: "Long-running agentic work", tag: "Deep", icon: claude },
  { id: "sol", name: "GPT-6.2 Sol", provider: "OpenAI", description: "Everyday chat & analysis", tag: "Everyday", icon: openai },
  { id: "sonnet", name: "Claude Sonnet 5.6", provider: "Claude", description: "Well-scoped coding & tasks", tag: "Balanced", icon: claude },
];

function DemoPicker({duration,stagger}:{duration:number;stagger:number}) {
  const [items,setItems]=useState(models);
  return <div style={{height:"25.8em"}}><ModelSwitcher items={items} defaultValue="astra" menuLabel="Switch model" defaultOpen closeOnSelect={false} onAddModel={model=>setItems(old=>[...old,model])} duration={duration} stagger={stagger}/></div>;
}
export const demo: Demo = {
  tag: "ModelSwitcher", fixed: ["items={models}", 'defaultValue="astra"', 'menuLabel="Switch model"', "defaultOpen", "closeOnSelect={false}", "onChange={selectModel}", "onAddModel={addModel}"],
  size: [25.5, 25.8], easing: [0.22, 0.7, 0.28, 1],
  controls: {
    duration: control("Duration", 100, 800, 20, 280, "ms"),
    stagger: control("Card delay", 0, 100, 5, 35, "ms"),
  },
  auto: async (h,v) => {
    for (const id of ["opus", "sol", "sonnet", "astra"]) {
      await h.wait(900); await h.click(`.model-option[data-model="${id}"]`); await h.wait(Math.max(850,v.duration));
    }
    await h.click(".model-add-button"); await h.wait(1100);
    await h.click(".model-form-actions button[type=button]"); await h.wait(700);
    await h.click(".model-trigger"); await h.wait(1000);
    await h.click(".model-trigger"); await h.wait(v.duration + v.stagger*4);
  },
  render: v => <DemoPicker duration={v.duration} stagger={v.stagger}/>,
};
