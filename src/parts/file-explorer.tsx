import { useState, useRef, useId, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import "./file-explorer.css";

export type ProjectEntry = {
  name: string;
  /** Providing children, even an empty array, makes this entry a folder. */
  children?: ProjectEntry[];
  /** Optional source text; the explorer only displays it and never executes it. */
  preview?: string;
  status?: "modified" | "added";
};

type Props = {
  project: string;
  entries: ProjectEntry[];
  startOpen?: string[];
  startSelected?: string;
  onSelect?: (path: string, entry: ProjectEntry) => void;
  /** Folder expansion duration, in milliseconds. */
  duration?: number;
  /** Tree depth spacing, in em. */
  indent?: number;
};
type Item = { entry: ProjectEntry; path: string; parent?: string; level: number };
type Group = Item & { matches: Group[] };

function FileGlyph({ entry, open }: { entry: ProjectEntry; open?: boolean }) {
  if (entry.children) {
    return <svg className="fx-folder-icon" aria-hidden="true" viewBox="0 0 20 20">
      {open ? <path d="M2 6.7V5a1.8 1.8 0 0 1 1.8-1.8h4l1.6 1.6H16a2 2 0 0 1 2 2v1M2 6.7h15.7a.8.8 0 0 1 .76.99l-1.9 6.86a1.5 1.5 0 0 1-1.45 1.1H4a2 2 0 0 1-2-2Z" /> : <path d="M2 5a1.7 1.7 0 0 1 1.7-1.7h4.1L9.4 5H16a2 2 0 0 1 2 2v6.7a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z" />}
    </svg>;
  }
  const ext = entry.name.split(".").pop()?.toLowerCase();
  const react = ext === "tsx" || ext === "jsx";
  const json = ext === "json";
  const css = ext === "css";
  const ts = ext === "ts" || ext === "js";
  return <svg className="fx-file-icon" data-kind={react ? "react" : json ? "json" : css ? "css" : ts ? "script" : ext === "svg" || ext === "png" ? "image" : "doc"} aria-hidden="true" viewBox="0 0 20 20">
    {react ? <><ellipse cx="10" cy="10" rx="8" ry="3.35" /><ellipse cx="10" cy="10" rx="8" ry="3.35" transform="rotate(60 10 10)" /><ellipse cx="10" cy="10" rx="8" ry="3.35" transform="rotate(120 10 10)" /><circle cx="10" cy="10" r=".75" fill="currentColor" stroke="none" /></>
      : json ? <path d="M7 3.1H5.9a1.8 1.8 0 0 0-1.8 1.8V7a2.8 2.8 0 0 1-2 3 2.8 2.8 0 0 1 2 3v2.1a1.8 1.8 0 0 0 1.8 1.8H7m6-13.8h1.1a1.8 1.8 0 0 1 1.8 1.8V7a2.8 2.8 0 0 0 2 3 2.8 2.8 0 0 0-2 3v2.1a1.8 1.8 0 0 1-1.8 1.8H13"/>
      : css ? <path d="m8 3-2.5 14M14.5 3 12 17M3.8 7.4h13.8M2.4 12.6h13.8"/>
      : ts ? <><rect x="2.5" y="3" width="15" height="14" rx="2"/><path d="M5.5 7.2h6m-3 0v6.3m6.4-5.7c-.6-.6-2.4-.7-2.4.7 0 1 2.4 1 2.4 2.3 0 1.4-2 1.8-3 .8"/></>
      : ext === "svg" || ext === "png" ? <><rect x="2.6" y="3.2" width="14.8" height="13.6" rx="2"/><circle cx="12.7" cy="7.4" r="1.4"/><path d="m3 13 4.2-4.3 3.6 4 2-1.6 4.3 4.1"/></>
      : <><path d="M5.3 2.6h5.9l4 4.2v9a1.6 1.6 0 0 1-1.6 1.6H5.3a1.6 1.6 0 0 1-1.6-1.6V4.2a1.6 1.6 0 0 1 1.6-1.6Zm6 0v4.5h3.9M6.5 10h5.7m-5.7 3.3h4.2"/></>}
  </svg>;
}

const chevron = <svg className="fx-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg>;
const searchIcon = <svg className="fx-search-icon" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.7" cy="8.7" r="5.2"/><path d="m12.6 12.6 4.2 4.2"/></svg>;

function Mark({ name, query }: { name: string; query: string }) {
  const pos = query ? name.toLowerCase().indexOf(query) : -1;
  return pos < 0 ? <>{name}</> : <>{name.slice(0, pos)}<mark>{name.slice(pos, pos + query.length)}</mark>{name.slice(pos + query.length)}</>;
}

function CodeLine({ line }: { line: string }) {
  const tokens = line.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:import|from|export|default|function|return|const|type|let|true|false|null)\b|\b\d+\b|<\/?[A-Z][\w.]*|\/\/.*$)/g);
  return <>{tokens.map((token, i) => {
    const kind = /^(import|from|export|default|function|return|const|type|let|true|false|null)$/.test(token)
      ? "keyword" : /^['"]/.test(token) ? "string" : /^\d+$/.test(token) ? "number" : /^<\/?[A-Z]/.test(token) ? "tag" : /^\/\//.test(token) ? "comment" : undefined;
    return <span key={i} data-token={kind}>{token}</span>;
  })}</>;
}

export function FileExplorer({
  project, entries, startOpen = [], startSelected, onSelect, duration = 240, indent = 1.05,
}: Props) {
  const all = new Map<string, Item>();
  function index(items: ProjectEntry[], parent?: string, level = 1) {
    for (const entry of items) {
      const path = parent ? parent + "/" + entry.name : entry.name;
      all.set(path, { entry, path, parent, level });
      if (entry.children) index(entry.children, path, level + 1);
    }
  }
  index(entries);
  const initial = startSelected && all.has(startSelected) && !all.get(startSelected)?.entry.children ? startSelected : [...all].find(([, item]) => !item.entry.children)?.[0];
  const [selected, setSelected] = useState(initial);
  const [focused, setFocused] = useState<string | undefined>(initial);
  const [expanded, setExpanded] = useState(() => {
    const open = new Set(startOpen);
    for (let parent = initial && all.get(initial)?.parent; parent; parent = all.get(parent)?.parent) open.add(parent);
    return open;
  });
  const [search, setSearch] = useState("");
  const [searchClosed, setSearchClosed] = useState<Set<string>>(() => new Set());
  const input = useRef<HTMLInputElement>(null);
  const nodes = useRef(new Map<string, HTMLLIElement>());
  const treeId = useId();
  const query = search.trim().toLowerCase();
  const opened = (path: string) => query ? !searchClosed.has(path) : expanded.has(path);
  function filter(items: ProjectEntry[], parent?: string): Group[] {
    return items.flatMap(entry => {
      const path = parent ? parent + "/" + entry.name : entry.name;
      const item = all.get(path)!;
      const matches = entry.children ? filter(entry.children, path) : [];
      return !query || path.toLowerCase().includes(query) || matches.length ? [{ ...item, matches }] : [];
    });
  }
  const groups = filter(entries);
  const visible: Group[] = [];
  function flatten(items: Group[]) {
    for (const item of items) {
      visible.push(item);
      if (item.entry.children && opened(item.path)) flatten(item.matches);
    }
  }
  flatten(groups);
  const tabPath = visible.some(item => item.path === focused) ? focused : visible[0]?.path;
  const active = selected ? all.get(selected) : undefined;

  function focus(path?: string) {
    if (!path) return;
    setFocused(path);
    nodes.current.get(path)?.focus();
  }
  function toggle(path: string) {
    const set = query ? setSearchClosed : setExpanded;
    set(previous => {
      const next = new Set(previous);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }
  function select(item: Item) {
    setSelected(item.path);
    onSelect?.(item.path, item.entry);
  }
  function changeSearch(value: string) {
    setSearch(value);
    setSearchClosed(new Set());
  }
  function keyboard(e: KeyboardEvent<HTMLUListElement>) {
    const path = (e.target as HTMLElement).closest<HTMLLIElement>("[data-fx-item]")?.dataset.fxItem;
    const at = visible.findIndex(item => item.path === path);
    if (at < 0) return;
    const item = visible[at];
    let target: string | undefined;
    switch (e.key) {
      case "ArrowDown": target = visible[Math.min(at + 1, visible.length - 1)]?.path; break;
      case "ArrowUp": target = visible[Math.max(at - 1, 0)]?.path; break;
      case "Home": target = visible[0]?.path; break;
      case "End": target = visible.at(-1)?.path; break;
      case "ArrowRight":
        if (item.entry.children && !opened(item.path)) toggle(item.path);
        else if (item.entry.children) target = item.matches[0]?.path;
        break;
      case "ArrowLeft":
        if (item.entry.children && opened(item.path)) toggle(item.path);
        else target = item.parent;
        break;
      case "Enter":
      case " ":
        if (item.entry.children) toggle(item.path);
        else select(item);
        break;
      default: return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (target) focus(target);
  }

  function render(items: Group[]): ReactNode {
    return items.map(item => {
      const folder = !!item.entry.children;
      const open = folder && opened(item.path);
      return (
        <li key={item.path} data-fx-item={item.path} role="treeitem" aria-label={item.entry.name + (item.entry.status ? ", " + item.entry.status : "")} aria-expanded={folder ? open : undefined}
          aria-selected={!folder ? selected === item.path : undefined}
          aria-level={item.level} tabIndex={item.path === tabPath ? 0 : -1}
          ref={node => { if (node) nodes.current.set(item.path, node); else nodes.current.delete(item.path); }}
          onFocus={e => { if (e.target === e.currentTarget) setFocused(item.path); }}>
          <div className="fx-row" data-fx-path={item.path} data-open={open || undefined}
            data-current={selected === item.path || undefined}
            style={{ "--depth": item.level - 1 } as CSSProperties}
            onClick={e => {
              e.stopPropagation();
              focus(item.path);
              if (folder) toggle(item.path);
              else select(item);
            }}>
            <span className="fx-caret">{folder ? chevron : null}</span>
            <FileGlyph entry={item.entry} open={open} />
            <span className="fx-name"><Mark name={item.entry.name} query={query}/></span>
            {item.entry.status && <span className="fx-status" data-status={item.entry.status} aria-hidden="true">{item.entry.status === "modified" ? "M" : "A"}</span>}
          </div>
          {folder && <div className="fx-fold" data-open={open || undefined} inert={!open} aria-hidden={!open}>
            <ul role="group">{render(item.matches)}</ul>
          </div>}
        </li>
      );
    });
  }
  return <section className="file-explorer" aria-label={project + " file explorer"} style={{ "--fx-duration": Math.max(0, duration) + "ms", "--fx-indent": Math.max(.55, indent) + "em" } as CSSProperties}>
    <header className="fx-heading">
      <span className="fx-workspace-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 3 8.5 4.7v8.6L12 21l-8.5-4.7V7.7L12 3Z"/><path d="m3.5 7.7 8.5 4.8 8.5-4.8M12 12.5V21m-4.2-15.6 8.4 4.7"/></svg></span>
      <div><strong>{project}</strong><span>Project explorer</span></div>
      <span className="fx-branch"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="4" cy="3" r="1.6"/><circle cx="4" cy="13" r="1.6"/><circle cx="12" cy="4" r="1.6"/><path d="M4 4.6v6.8m8-5.8c0 4.5-8 2-8 6"/></svg> main</span>
    </header>
    <div className="fx-search">
      {searchIcon}<input className="fx-search-input" ref={input} type="text" value={search} aria-label="Filter project files" placeholder="Filter files…" aria-controls={treeId}
        onChange={e => changeSearch(e.target.value)}
        onKeyDown={e => { if (e.key === "Escape") changeSearch(""); if (e.key === "ArrowDown" && visible[0]) { e.preventDefault(); focus(visible[0].path); } }} />
      {search && <button className="fx-clear-search" type="button" aria-label="Clear file filter" onClick={() => { changeSearch(""); input.current?.focus(); }}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8"/></svg></button>}
    </div>
    <div className="fx-tree-scroll">
      <ul className="fx-tree" id={treeId} role="tree" aria-label="Project files" onKeyDown={keyboard}>{render(groups)}</ul>
      {query && !visible.length && <p className="fx-empty" role="status">No matching files</p>}
    </div>
    <footer className="fx-preview" aria-label="Selected file preview">
      {active && !active.entry.children ? <>
        <div className="fx-preview-header"><FileGlyph entry={active.entry}/><span title={active.path}>{active.path}</span><span className="fx-preview-caption">Preview</span></div>
        <div className="fx-code-scroll" key={active.path} tabIndex={0} aria-label={active.path + " source"}>
          {(active.entry.preview ?? "No preview available.").split("\n").map((line, i) => <div className="fx-code-line" key={i}><span aria-hidden="true">{i + 1}</span><code><CodeLine line={line}/></code></div>)}
        </div>
      </> : <div className="fx-empty">Select a file to preview</div>}
    </footer>
  </section>;
}
