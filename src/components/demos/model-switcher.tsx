import { useState } from "react";
import { ModelComposer, type ModelOption } from "../../parts/model-switcher";
import { control, type Demo } from "../demo-kit";

// Published model names (December 2026); this is a local interface demo,
// not an integration or an indication of entitlement on any provider plan.
// Brand marks are official provider assets, separate from the MIT component.
const openai = <img src="/client-icons/openai-blossom.svg" data-mark="padded" alt="" />;
const claude = <img src="/client-icons/claude-logo.svg" alt="" />;
const models: ModelOption[] = [
  { id: "astra", name: "GPT-6.3 Astra", provider: "OpenAI", description: "Complex coding & research", tag: "Reasoning", icon: openai, effortLevels:["Light","Medium","High","Extra high","Max"], defaultEffort:"Light" },
  { id: "opus", name: "Claude Opus 5.6", provider: "Claude", description: "Long-running agentic work", tag: "Deep", icon: claude, effortLevels:["Low","Medium","High","Extra high","Max"], defaultEffort:"Medium" },
  { id: "sol", name: "GPT-6.2 Sol", provider: "OpenAI", description: "Everyday chat & analysis", tag: "Everyday", icon: openai, effortLevels:["Instant","Light","Medium","High"], defaultEffort:"Medium" },
  { id: "sonnet", name: "Claude Sonnet 5.6", provider: "Claude", description: "Well-scoped coding & tasks", tag: "Balanced", icon: claude, effortLevels:["Low","Medium","High","Extra high","Max"], defaultEffort:"Medium" },
];

function DemoPicker({duration,stagger}:{duration:number;stagger:number}) {
  const [items,setItems]=useState(models);
  return <ModelComposer items={items} defaultValue="astra" initialPanel="models" onAddModel={model=>setItems(old=>[...old,model])} duration={duration} stagger={stagger}/>;
}
export const demo: Demo = {
  tag: "ModelComposer", fixed: ["items={models}", 'defaultValue="astra"', 'initialPanel="models"', "onChange={selectModel}", "onAddModel={addModel}", "onEffortChange={setEffort}", "onSend={sendMessage}"],
  size: [28,33], easing: [0.22, 0.7, 0.28, 1],
  controls: {
    duration: control("Duration", 100, 800, 20, 280, "ms"),
    stagger: control("Card delay", 0, 100, 5, 35, "ms"),
  },
  auto: async (h,v) => {
    await h.wait(900);await h.click('.model-option[data-model="opus"]');await h.wait(v.duration+400);
    await h.click(".model-effort-trigger");await h.wait(v.duration+250);
    await h.slide(".model-effort-input",3,800);await h.wait(850);
    await h.click(".model-trigger");await h.wait(v.duration+v.stagger*4);
    await h.click(".model-add-button");await h.wait(850);
    await h.click(".model-form-actions button[type=button]");await h.wait(400);
    await h.click('.model-option[data-model="astra"]');await h.wait(700);
    h.restart();await h.wait(450);
  },
  render: v => <DemoPicker duration={v.duration} stagger={v.stagger}/>,
};
