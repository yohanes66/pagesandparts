import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import "./model-switcher.css";

export type ModelOption = {
  id: string;
  name: string;
  description: string;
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
  /** Open on mount without taking focus. Useful when showing the menu itself. */
  defaultOpen?: boolean;
  menuLabel?: string;
  /** Time for the menu and selection transitions, in milliseconds. */
  duration?: number;
  /** Delay between the entrance of successive rows, in milliseconds. */
  stagger?: number;
};

function Mark({ model }: { model: ModelOption }) {
  return <span className="model-mark" data-tone={model.tone || "slate"} aria-hidden="true">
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

export function ModelSwitcher({ items, value, defaultValue, onChange, defaultOpen = false, menuLabel = "Models", duration = 280, stagger = 35 }: Props) {
  const [choice, setChoice] = useState(defaultValue ?? items.find((item) => !item.disabled)?.id);
  const [open, setOpen] = useState(defaultOpen);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef(false);
  const optionsId = useId();
  const current = items.find((item) => item.id === (value ?? choice)) ?? items.find((item) => !item.disabled);
  const selectable = items.some((item) => !item.disabled);
  const visible = open && selectable;
  const buttons = () => Array.from(root.current?.querySelectorAll<HTMLButtonElement>(".model-option:not(:disabled)") ?? []);

  function close(restoreFocus = false) {
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
    setOpen(false);
  }

  function choose(id: string) {
    if (!items.some((item) => item.id === id && !item.disabled)) return;
    if (current?.id !== id) {
      if (value === undefined) setChoice(id);
      onChange?.(id);
    }
    close(!!root.current?.contains(document.activeElement));
  }

  useEffect(() => {
    if (!visible) return;
    if (focusOnOpen.current) {
      focusOnOpen.current = false;
      const rows = Array.from(root.current?.querySelectorAll<HTMLButtonElement>(".model-option:not(:disabled)") ?? []);
      (rows.find((row) => row.getAttribute("aria-selected") === "true") ?? rows[0])?.focus({ preventScroll: true });
    }
    const onOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, [visible]);

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    const { key } = event;
    if (key === "Escape" && visible) {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return;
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
    const next = key === "Home" ? 0 : key === "End" ? rows.length - 1 :
      active < 0 ? (key === "ArrowDown" ? 0 : rows.length - 1) :
      (active + (key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
    rows[next].focus({ preventScroll: true });
  }

  return (
    <div className="model-switcher" ref={root} data-open={visible || undefined}
      style={{ "--model-ms": `${duration}ms`, "--model-stagger": `${stagger}ms` } as CSSProperties}
      onKeyDown={handleKey}
      onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <button ref={trigger} className="model-trigger" type="button" disabled={!selectable}
        aria-haspopup="listbox" aria-expanded={visible} aria-controls={optionsId}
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
          <span className="model-current-copy"><small>Current model</small><strong>{current?.name ?? "No models available"}</strong></span>
        </span>
        <span className="model-chevron" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="m8 10 4 4 4-4" /></svg>
        </span>
      </button>
      <div className="model-menu" inert={!visible} aria-hidden={!visible ? true : undefined}>
        <div className="model-menu-label" id={`${optionsId}-label`}>{menuLabel}<span>{items.filter((item) => !item.disabled).length} available</span></div>
        <div id={optionsId} className="model-options" role="listbox" aria-labelledby={`${optionsId}-label`}>
          {items.map((model, i) => (
            <button className="model-option" type="button" role="option"
              key={model.id} data-model={model.id} disabled={model.disabled}
              tabIndex={-1} aria-selected={current?.id === model.id}
              style={{ "--model-i": i } as CSSProperties}
              onClick={() => choose(model.id)}>
              <Mark model={model} />
              <span className="model-option-copy"><strong>{model.name}</strong><small>{model.description}</small></span>
              <span className="model-end">
                {model.tag ? <span className="model-tag">{model.tag}</span> : null}
                <svg className="model-check" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m4.5 10 3.4 3.4 7.6-7.6" pathLength="1" /></svg>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
