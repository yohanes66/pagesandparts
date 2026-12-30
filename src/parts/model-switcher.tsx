import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type SubmitEvent, type RefObject } from "react";
import "./model-switcher.css";

export type ModelOption = {
  id: string;
  name: string;
  description: string;
  /** Optional provider name, independent from the model name. */
  provider?: string;
  tag?: string;
  glyph?: "orbit" | "weave" | "flash" | "code";
  tone?: "slate" | "violet" | "amber" | "teal";
  icon?: ReactNode;
  disabled?: boolean;
  effortLevels?: string[];
  defaultEffort?: string;
};

type Props = {
  items: ModelOption[];
  /** Controlled selection; omit to use defaultValue instead. */
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Optional management entry point. Receive the added local model data. */
  onAddModel?: (model: ModelOption) => void;
  /** Open on mount without taking focus. Useful when showing the menu itself. */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  variant?: "tray" | "composer";
  /** Keep the comparison panel open after selecting an option. */
  closeOnSelect?: boolean;
  menuLabel?: string;
  /** Time for the menu and selection transitions, in milliseconds. */
  duration?: number;
  /** Delay between the entrance of successive rows, in milliseconds. */
  stagger?: number;
};

function Mark({ model }: { model: ModelOption }) {
  return <span className="model-mark" data-tone={model.tone || "slate"} data-custom={!!model.icon || undefined} aria-hidden="true">
    {model.icon ?? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {model.glyph === "weave" ? <>
        <path d="M4.5 12c0-4.2 3.9-7.5 8.1-5.8L20 9.4c2 1 .9 4.1-1.3 3.7l-5.5-1.6"/>
        <path d="M19.5 12c0 4.2-3.9 7.5-8.1 5.8L4 14.6c-2-1-.9-4.1 1.3-3.7l5.5 1.6"/>
      </> : model.glyph === "flash" ? <path d="M12.9 3.5 5.8 13h5.7l-.4 7.5 7.1-9.5h-5.7l.4-7.5Z" /> : model.glyph === "code" ? <>
        <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2.5-12-3 14" />
      </> : <>
        <ellipse cx="12" cy="12" rx="8.3" ry="4.5" transform="rotate(-38 12 12)" />
        <path d="M9.1 4.5c3.5-1.5 7.7.8 9 4.2" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
        <circle cx="18.7" cy="6.8" r="1.25" fill="currentColor" stroke="none" />
      </>}
    </svg>}
  </span>;
}

function ProviderField({id,value,onChange,choices,inputRef}:{id:string;value:string;onChange:(value:string)=>void;choices:[string,ModelOption[]][];inputRef:RefObject<HTMLInputElement|null>}) {
  const [open,setOpen]=useState(false),[filter,setFilter]=useState(false),[active,setActive]=useState(-1);
  const listId=id+"-list";
  const results=choices.filter(([name])=>!filter||name.toLowerCase().includes(value.trim().toLowerCase()));
  const select=(name:string)=>{onChange(name);setOpen(false);setFilter(false);setActive(-1);};
  return <div className="model-provider-field" onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setOpen(false);}}>
    <label htmlFor={id}>Provider</label>
    <div className="model-provider-control" data-open={open||undefined}>
      <input id={id} ref={inputRef} role="combobox" aria-autocomplete="list" aria-controls={listId} aria-expanded={open}
        aria-activedescendant={open&&active>=0&&results[active]?listId+"-"+active:undefined}
        value={value} placeholder="Choose or type a provider" autoComplete="off" required maxLength={40}
        onChange={e=>{onChange(e.target.value);setFilter(true);setActive(-1);setOpen(true);}}
        onKeyDown={e=>{
          if(e.key==="Escape"&&open){e.preventDefault();e.stopPropagation();setOpen(false);return;}
          if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();e.stopPropagation();if(!open){setFilter(false);setOpen(true);setActive(0);}else if(results.length)setActive(n=>(n+(e.key==="ArrowDown"?1:-1)+results.length)%results.length);return;}
          if(e.key==="Enter"&&open&&active>=0&&results[active]){e.preventDefault();e.stopPropagation();select(results[active][0]);}
        }} />
      <button type="button" className="model-provider-toggle" aria-label="Show providers" aria-expanded={open} aria-controls={listId} onClick={()=>{setFilter(false);setActive(-1);setOpen(!open);}}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>
      </button>
    </div>
    {open&&<div className="model-provider-list" role="listbox" id={listId} aria-label="Available providers">
      {results.map(([name,models],i)=><button id={listId+"-"+i} type="button" role="option" aria-selected={value.toLowerCase()===name.toLowerCase()} data-active={active===i||undefined} key={name} onMouseDown={e=>e.preventDefault()} onClick={()=>select(name)}><Mark model={models[0]}/><span>{name}</span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m4.5 10 3.4 3.4 7.6-7.6"/></svg></button>)}
      {!results.length&&<small>Use the provider you typed.</small>}
    </div>}
  </div>;
}

export function ModelSwitcher({ items, value, defaultValue, onChange, onAddModel, defaultOpen = false, open:controlledOpen, onOpenChange, variant="tray", closeOnSelect = true, menuLabel = "Choose a model", duration = 280, stagger = 35 }: Props) {
  const [choice, setChoice] = useState(defaultValue ?? items.find((item) => !item.disabled)?.id);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open=controlledOpen??internalOpen;
  const setOpen=(next:boolean)=>{if(controlledOpen===undefined)setInternalOpen(next);onOpenChange?.(next);};
  const [adding, setAdding] = useState(false);
  const [provider, setProvider] = useState("");
  const [modelName, setModelName] = useState("");
  const [description, setDescription] = useState("");
  const addProviderInput = useRef<HTMLInputElement>(null);
  const focusAdd = useRef(false);
  const addButton = useRef<HTMLButtonElement>(null);
  const addedId = useRef<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef(false);
  const optionsId = useId();
  const current = items.find((item) => item.id === (value ?? choice)) ?? items.find((item) => !item.disabled);
  const selectable = items.some((item) => !item.disabled);
  const groups = Array.from(items.reduce((map, item) => {
    const label = item.provider?.trim() || "Other models";
    map.set(label, [...(map.get(label) ?? []), item]);
    return map;
  }, new Map<string, ModelOption[]>()));
  const available = items.filter(item => !item.disabled).length;
  const visible = open && selectable;
  useEffect(()=>{if(!visible)setAdding(false);},[visible]);
  const buttons = () => Array.from(root.current?.querySelectorAll<HTMLButtonElement>(".model-option:not(:disabled)") ?? []);

  function close(restoreFocus = false) {
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
    setOpen(false);
    setAdding(false);
  }

  function choose(id: string) {
    if (!items.some((item) => item.id === id && !item.disabled)) return;
    if (current?.id !== id) {
      if (value === undefined) setChoice(id);
      onChange?.(id);
    }
    if (closeOnSelect) close(!!root.current?.contains(document.activeElement));
  }

  function addModel(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = modelName.trim(), brand = provider.trim();
    if (!name || !brand || !onAddModel) return;
    let base = (brand + "-" + name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "custom-model";
    let id = base, n = 2; while (items.some(item => item.id === id)) id = base + "-" + n++;
    const existing = items.find(item => item.provider?.toLowerCase() === brand.toLowerCase());
    addedId.current = closeOnSelect ? null : id;
    onAddModel({ id, name, provider: existing?.provider || brand, description: description.trim() || "Custom model", tag: "Custom", icon: existing?.icon, tone: existing?.tone, glyph: existing?.glyph || "code" });
    if (value === undefined) setChoice(id);
    onChange?.(id);
    setAdding(false); setProvider(""); setModelName(""); setDescription("");
    if(closeOnSelect)close(true);
  }
  useEffect(() => {
    if (adding && focusAdd.current) { focusAdd.current=false; addProviderInput.current?.focus({preventScroll:true}); }
    if (!adding && addedId.current) {
      const selected = buttons().find(btn => btn.dataset.model === addedId.current);
      if (selected) { selected.focus({preventScroll:true}); selected.scrollIntoView({block:"nearest",inline:"nearest"}); addedId.current=null; }
    }
  }, [adding,items]);
  useEffect(() => {
    if (!visible) return;
    if (focusOnOpen.current) {
      focusOnOpen.current = false;
      const rows = Array.from(root.current?.querySelectorAll<HTMLButtonElement>(".model-option:not(:disabled)") ?? []);
      (rows.find((row) => row.getAttribute("aria-selected") === "true") ?? rows[0])?.focus({ preventScroll: true });
    }
    const onOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) { setAdding(false); setOpen(false); }
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, [visible]);

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    const { key } = event;
    if (key === "Escape" && visible) {
      event.preventDefault();
      event.stopPropagation();
      if (adding) {setAdding(false);requestAnimationFrame(()=>addButton.current?.focus({preventScroll:true}));} else close(true);
      return;
    }
    if (adding || !["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"].includes(key)) return;
    if (!visible) {
      if (!selectable) return;
      event.preventDefault();
      focusOnOpen.current = true;
      setOpen(true);
      return;
    }
    event.preventDefault();
    const rows = buttons();
    if (!rows.length) return;
    const active = rows.indexOf(document.activeElement as HTMLButtonElement);
    // The cards are arranged in provider columns. Vertical movement follows
    // the active provider, horizontal movement selects the adjacent group.
    let next = key === "Home" ? 0 : key === "End" ? rows.length - 1 :
      active < 0 ? (key === "ArrowUp" || key === "ArrowLeft" ? rows.length - 1 : 0) :
      (active + (key === "ArrowUp" || key === "ArrowLeft" ? -1 : 1) + rows.length) % rows.length;
    if (active >= 0 && (key === "ArrowLeft" || key === "ArrowRight")) {
      const col = rows[active].closest(".model-group");
      const groups = Array.from(root.current?.querySelectorAll(".model-group") ?? []);
      const groupIndex = col ? groups.indexOf(col) : -1;
      const siblings = col ? Array.from(col.querySelectorAll<HTMLButtonElement>(".model-option:not(:disabled)")) : [];
      const rowIndex = siblings.indexOf(rows[active]);
      const target = groups[(groupIndex + (key === "ArrowRight" ? 1 : -1) + groups.length) % groups.length];
      const candidates = Array.from(target?.querySelectorAll<HTMLButtonElement>(".model-option:not(:disabled)") ?? []);
      if (candidates.length) next = rows.indexOf(candidates[Math.max(0,Math.min(rowIndex,candidates.length-1))]);
    }
    rows[next]?.focus({ preventScroll: true });
  }

  return (
    <div className="model-switcher" ref={root} data-open={visible || undefined} data-variant={variant}
      style={{ "--model-ms": `${duration}ms`, "--model-stagger": `${stagger}ms` } as CSSProperties}
      onKeyDown={handleKey}
      onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) { setOpen(false); setAdding(false); } }}>
      <button ref={trigger} className="model-trigger" type="button" disabled={!selectable}
        aria-haspopup="listbox" aria-expanded={visible} aria-controls={`${optionsId}-panel`}
        aria-label={`Select model: ${current?.name ?? "No models available"}`}
        onClick={(event) => {
          if (visible) close();
          else {
            // The autoplay choreography never steals the visitor's focus.
            focusOnOpen.current = event.nativeEvent.isTrusted;
            setOpen(true);
          }
        }}>
        <span className="model-current" key={current?.id ?? "empty"}>
          {current ? <Mark model={current} /> : null}
          <span className="model-current-copy"><small>Current model{current?.provider ? ` · ${current.provider}` : ""}</small><strong>{current?.name ?? "No models available"}</strong><span>{current?.description}</span></span>
        </span>
        <span className="model-trigger-end"><span className="model-switch-label">{visible ? "Hide" : "Switch"}</span><span className="model-chevron" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="m8 10 4 4 4-4" /></svg>
        </span></span>
      </button>
      <div className="model-menu" id={`${optionsId}-panel`} inert={!visible} aria-hidden={!visible ? true : undefined}>
        <div className="model-menu-label" id={`${optionsId}-label`}><span><strong>{adding ? "Add a model" : menuLabel}</strong><small>Local demo · no API connection</small></span><span className="model-count">{available} models</span></div>
        {adding ? <form className="model-add-form" onSubmit={addModel}>
          <ProviderField id={`${optionsId}-provider`} value={provider} onChange={setProvider} choices={groups} inputRef={addProviderInput}/>
          <label>Model name<input value={modelName} onChange={e=>setModelName(e.target.value)} placeholder="Enter model name" required maxLength={50}/></label>
          <label>Description <small>Optional</small><input value={description} onChange={e=>setDescription(e.target.value)} placeholder="What is it best for?" maxLength={60}/></label>
          <div className="model-form-actions"><button type="button" onClick={e=>{setAdding(false);if(e.nativeEvent.isTrusted)requestAnimationFrame(()=>addButton.current?.focus({preventScroll:true}));}}>Cancel</button><button type="submit" disabled={!provider.trim()||!modelName.trim()}>Add model</button></div>
        </form> : <>
        <div id={optionsId} className="model-options" role="listbox" aria-labelledby={`${optionsId}-label`}>
          {groups.map(([label,models],g) => <div key={label} className="model-group" role="group" aria-label={label}>
            <div className="model-group-title"><Mark model={models[0]}/><span>{label}</span><small>{models.length}</small></div>
            {models.map((model,i) => <button className="model-option" type="button" role="option"
              key={model.id} data-model={model.id} disabled={model.disabled}
              tabIndex={-1} aria-selected={current?.id === model.id}
              style={{ "--model-i": g+i } as CSSProperties}
              onClick={() => choose(model.id)}>
              <span className="model-option-top">
                {model.tag ? <span className="model-tag">{model.tag}</span> : <span className="model-tag">Model</span>}
                <span className="model-check-shell" aria-hidden="true"><svg className="model-check" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m4.5 10 3.4 3.4 7.6-7.6" pathLength="1" /></svg></span>
              </span>
              <span className="model-option-copy"><strong>{model.name}</strong><small>{model.description}</small></span>
            </button>)}
          </div>)}
        </div>
        {onAddModel && <button className="model-add-button" ref={addButton} type="button" onClick={e=>{focusAdd.current=e.nativeEvent.isTrusted;setAdding(true);}}><svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M10 4v12M4 10h12"/></svg> Add another model</button>}
        </> }
      </div>
    </div>
  );
}

export type ComposerRequest = { prompt: string; model: string; effort: string };
type ComposerProps = Omit<Props,"open"|"onOpenChange"|"variant"|"defaultOpen"|"closeOnSelect"> & {
  /** Set an initial open panel for a demo, or leave the composer compact. */
  initialPanel?: "models" | "effort" | null;
  onSend?: (request: ComposerRequest) => void;
  onEffortChange?: (model: string, effort: string) => void;
  placeholder?: string;
};

const defaultLevels = ["Light", "Medium", "High"];
function EffortTrack({levels,selected,onChange}:{levels:string[];selected:string;onChange:(value:string)=>void}) {
  const index=Math.max(0,levels.indexOf(selected));
  const pct=levels.length<=1?0:index/(levels.length-1)*100;
  return <div className="model-effort-track" style={{"--effort-pct":pct+"%"} as CSSProperties}>
    <div className="model-effort-rail" aria-hidden="true">
      <span className="model-effort-fill"/>
      {levels.map((label,i)=><i key={label} className="model-effort-stop" data-on={i<=index||undefined} style={{left:`${levels.length<=1?0:i/(levels.length-1)*100}%`}}/>)}
      <span className="model-effort-knob"/>
    </div>
    <input className="model-effort-input" type="range" min={0} max={Math.max(0,levels.length-1)} step={1} value={index} onChange={e=>onChange(levels[+e.currentTarget.value])} aria-label="Reasoning effort" aria-valuetext={selected} disabled={levels.length<=1}/>
  </div>;
}

/** A real composer-style entry point. The demo's model selection, effort and
 * text stay local, while callbacks let an application connect its own backend. */
export function ModelComposer({items,value,defaultValue,onChange,onAddModel,initialPanel=null,onSend,onEffortChange,placeholder="Ask anything…",duration=280,stagger=35,menuLabel="Switch model"}:ComposerProps) {
  const [choice,setChoice]=useState(defaultValue??items.find(item=>!item.disabled)?.id);
  const [panel,setPanel]=useState<"models"|"effort"|null>(initialPanel);
  const [efforts,setEfforts]=useState<Record<string,string>>({});
  const [text,setText]=useState("");
  const [last,setLast]=useState<ComposerRequest|null>(null);
  const area=useRef<HTMLDivElement>(null);
  const sliderButton=useRef<HTMLButtonElement>(null);
  const effortFocus=useRef(false);
  const effortId=useId();
  const current=items.find(item=>item.id===(value??choice))??items.find(item=>!item.disabled);
  const levels=current?.effortLevels?.length?current.effortLevels:defaultLevels;
  const wanted=current?efforts[current.id]??current.defaultEffort??levels[Math.min(1,levels.length-1)]:"";
  const selected=levels.includes(wanted)?wanted:levels[0];
  function select(id:string) {if(value===undefined)setChoice(id);onChange?.(id);setPanel(null);}
  function adjust(effort:string) {if(!current)return;setEfforts(prev=>({...prev,[current.id]:effort}));onEffortChange?.(current.id,effort);}
  function send() {
    if(!current||!text.trim())return;
    const req={prompt:text.trim(),model:current.id,effort:selected};
    setLast(req);setText("");setPanel(null);onSend?.(req);
  }
  useEffect(()=>{
    if(panel!=="effort")return;
    if(effortFocus.current){effortFocus.current=false;area.current?.querySelector<HTMLInputElement>(".model-effort-input")?.focus({preventScroll:true});}
    const outside=(e:PointerEvent)=>{if(!area.current?.contains(e.target as Node))setPanel(null);};
    document.addEventListener("pointerdown",outside);
    return()=>document.removeEventListener("pointerdown",outside);
  },[panel]);
  return <section className="model-chat-shell" data-panel={panel??undefined} aria-label="Multi-model chat composer" style={{"--model-ms":duration+"ms"} as CSSProperties}>
    <header className="model-chat-header"><span className="model-chat-brand">Conversation</span><span className="model-local"><i/> Local demo</span></header>
    <div className="model-chat-body" aria-live="polite">{last?<><div className="model-chat-bubble">{last.prompt}</div><div className="model-chat-status">Prepared locally · {items.find(item=>item.id===last.model)?.name??last.model} · {last.effort}</div></>:<div className="model-chat-intro"><strong>What can I help with?</strong><span>Choose a model and set its reasoning effort.</span></div>}</div>
    <div className="model-chat-composer" ref={area} onKeyDown={e=>{if(e.key==="Escape"&&panel==="effort"){e.preventDefault();setPanel(null);sliderButton.current?.focus({preventScroll:true});}}}>
      <textarea aria-label="Message" value={text} onChange={e=>setText(e.target.value)} placeholder={placeholder} onFocus={()=>setPanel(null)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send();}}}/>
      <div className="model-chat-tools">
        <ModelSwitcher items={items} value={current?.id} onChange={select} onAddModel={onAddModel} open={panel==="models"} onOpenChange={v=>setPanel(prev=>v?"models":prev==="models"?null:prev)} variant="composer" closeOnSelect menuLabel={menuLabel} duration={duration} stagger={stagger}/>
        <div className="model-effort-control">
          <button ref={sliderButton} type="button" className="model-effort-trigger" aria-label={`Reasoning effort: ${selected}`} aria-expanded={panel==="effort"} aria-controls={effortId} disabled={!current} onClick={e=>{effortFocus.current=e.nativeEvent.isTrusted;setPanel(prev=>prev==="effort"?null:"effort");}}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16M9 5v4m6 1v4m-5 1v4"/></svg><span>{selected}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>
          </button>
        </div>
        <button type="button" className="model-chat-send" aria-label="Send message" disabled={!text.trim()||!current} onClick={send}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button>
      </div>
      {panel==="effort"&&current&&<section className="model-effort-panel" id={effortId} aria-label="Reasoning settings"><header><span><b>Reasoning effort</b><small>{current.name} · local preference</small></span><strong key={selected}>{selected}</strong></header><EffortTrack levels={levels} selected={selected} onChange={adjust}/><div className="model-effort-labels"><span>{levels[0]}</span><span>{levels.at(-1)}</span></div></section>}
    </div>
  </section>;
}
