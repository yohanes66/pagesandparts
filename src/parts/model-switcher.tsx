import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type SubmitEvent } from "react";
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

export function ModelSwitcher({ items, value, defaultValue, onChange, onAddModel, defaultOpen = false, closeOnSelect = true, menuLabel = "Choose a model", duration = 280, stagger = 35 }: Props) {
  const [choice, setChoice] = useState(defaultValue ?? items.find((item) => !item.disabled)?.id);
  const [open, setOpen] = useState(defaultOpen);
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
    addedId.current = id;
    onAddModel({ id, name, provider: existing?.provider || brand, description: description.trim() || "Custom model", tag: "Custom", icon: existing?.icon, tone: existing?.tone, glyph: existing?.glyph || "code" });
    if (value === undefined) setChoice(id);
    onChange?.(id);
    setAdding(false); setProvider(""); setModelName(""); setDescription("");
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
    <div className="model-switcher" ref={root} data-open={visible || undefined}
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
          <label>Provider<input ref={addProviderInput} list={`${optionsId}-providers`} value={provider} onChange={e=>setProvider(e.target.value)} placeholder="e.g. OpenAI" required maxLength={40}/></label>
          <datalist id={`${optionsId}-providers`}>{groups.map(([label])=><option key={label} value={label}/>)}</datalist>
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
