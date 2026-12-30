import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./dev-terminal.css";

export type TerminalLine = {
  text: string;
  tone?: "default" | "muted" | "success" | "accent" | "error";
};
type Entry = { command: string; lines: TerminalLine[] };
type Props = {
  project?: string;
  /** Milliseconds between the simulated command's output lines. */
  lineDelay?: number;
  /** Set an empty string to start without a transcript. */
  initialCommand?: string;
  /** Extra exact-match commands, containing only local text results. */
  commands?: Record<string, TerminalLine[]>;
  onCommand?: (command: string) => void;
};

const line = (text: string, tone: TerminalLine["tone"] = "default"): TerminalLine => ({ text, tone });
const demoCommands: Record<string, TerminalLine[]> = {
  "npm run dev": [
    line("> studio@1.0.0 dev", "muted"),
    line("> vite", "muted"),
    line(""),
    line("  VITE  ready in 184 ms", "success"),
    line("  →  Local:   http://localhost:5173/", "accent"),
    line("  →  press h + enter for help", "muted"),
  ],
  "npm test": [
    line(" RUN  v3.2.0 /studio", "accent"),
    line(" ✓ src/format.test.ts (4 tests)", "success"),
    line(" ✓ src/Button.test.tsx (3 tests)", "success"),
    line(" ✓ src/router.test.ts (5 tests)", "success"),
    line(""),
    line(" Test files   3 passed (3)", "muted"),
    line("      Tests  12 passed (12)", "success"),
  ],
  "npm run build": [
    line("> tsc && vite build", "muted"),
    line("✓ 42 modules transformed.", "success"),
    line("dist/index.html      0.46 kB", "muted"),
    line("dist/assets/app.js  84.21 kB", "muted"),
    line("✓ built in 724 ms", "success"),
  ],
  ls: [line("src/   public/   package.json   README.md", "accent")],
  pwd: [line("/studio")],
  "git status": [line("On branch main"), line("nothing to commit, working tree clean", "success")],
  "node -v": [line("v22.16.0")],
};
const allowed = ["help", "ls", "pwd", "git status", "npm run dev", "npm test", "npm run build", "node -v", "clear"];
const clampDelay = (delay: number) => Number.isFinite(delay) ? Math.min(1000, Math.max(0, delay)) : 110;

function result(command: string, project: string, commands?: Props["commands"]): TerminalLine[] {
  if (command === "help" || command === "h") {
    return [line("Local demo · supported commands", "muted"), line([...new Set([...allowed, ...Object.keys(commands ?? {})])].join("  ·  "), "accent")];
  }
  if (commands && Object.prototype.hasOwnProperty.call(commands, command)) return commands[command];
  if (Object.prototype.hasOwnProperty.call(demoCommands, command)) {
    return demoCommands[command].map(({ text, tone }) => ({ text: text.replaceAll("studio", project), tone }));
  }
  return [line(`command not found: ${command}`, "error"), line("Type help to see the available commands.", "muted")];
}

function TerminalIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m7.5 9 3 3-3 3M13 15h3" /></svg>;
}

export function DevTerminal({ project = "studio", lineDelay = 110, initialCommand = "npm run dev", commands, onCommand }: Props) {
  const [entries, setEntries] = useState<Entry[]>(() => initialCommand.trim() ? [{ command: initialCommand, lines: result(initialCommand, project, commands) }] : []);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const historyIndex = useRef(0);
  const draft = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const stickToEnd = useRef(true);
  const reduced = useRef(false);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { reduced.current = media.matches; };
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (output.current && stickToEnd.current) output.current.scrollTop = output.current.scrollHeight;
  }, [entries, busy]);

  function stop() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!busy) return;
    setBusy(false);
    setEntries((previous) => previous.map((entry, i) => i === previous.length - 1 ? { ...entry, lines: [...entry.lines, line("^C  interrupted", "muted")] } : entry));
  }

  function clear() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setBusy(false);
    setEntries([]);
    stickToEnd.current = true;
  }

  function run(raw: string) {
    const command = raw.trim();
    if (!command || busy) return;
    setText("");
    draft.current = "";
    setHistory((previous) => {
      const next = [...previous, command].slice(-50);
      historyIndex.current = next.length;
      return next;
    });
    onCommand?.(command);
    if (command === "clear") { clear(); return; }
    const lines = result(command, project, commands);
    const delay = reduced.current ? 0 : clampDelay(lineDelay);
    stickToEnd.current = true;
    setEntries((previous) => [...previous.slice(-14), { command, lines: delay ? [] : lines }]);
    if (!delay || !lines.length) return;
    setBusy(true);
    let written = 0;
    const write = () => {
      const next = lines.slice(0, ++written);
      setEntries((previous) => previous.map((entry, i) => i === previous.length - 1 ? { ...entry, lines: next } : entry));
      if (written < lines.length) timer.current = setTimeout(write, delay);
      else { timer.current = null; setBusy(false); }
    };
    timer.current = setTimeout(write, delay);
  }

  function keys(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex.current === history.length) draft.current = text;
      historyIndex.current = Math.max(0, Math.min(history.length, historyIndex.current + (e.key === "ArrowUp" ? -1 : 1)));
      setText(history[historyIndex.current] ?? draft.current);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") {
      e.preventDefault(); clear();
    } else if (e.key === "Escape" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c" && busy && input.current?.selectionStart === input.current?.selectionEnd)) {
      if (busy) { e.preventDefault(); stop(); }
    }
  }

  return (
    <section className="dev-terminal" aria-label="Interactive simulated development terminal">
      <header className="dev-terminal-head">
        <span className="dev-terminal-title"><TerminalIcon /> Terminal <span className="dev-terminal-shell">zsh</span></span>
        <div className="dev-terminal-head-actions">
          <span className="dev-terminal-indicator"><i /> Local demo</span>
          <button type="button" className="dev-terminal-clear" aria-label="Clear terminal" title="Clear terminal" onClick={clear}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14m-9-2h4M7 6l1 14h8l1-14M10 10v6m4-6v6" /></svg>
          </button>
        </div>
      </header>
      <div className="dev-terminal-scroll" ref={output} role="log" aria-label="Terminal output" tabIndex={0} aria-busy={busy}
        onScroll={(e) => { const el = e.currentTarget; stickToEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 20; }}>
        {entries.map((entry, i) => (
          <div className="dev-terminal-entry" key={i}>
            <div className="dev-terminal-command"><span className="dev-terminal-prefix" aria-hidden="true">~/{project} <b>❯</b></span><span>{entry.command}</span></div>
            <div className="dev-terminal-lines">
              {entry.lines.map((row, n) => <div className="dev-terminal-line" key={n} data-tone={row.tone ?? "default"}>{row.text || "\u00a0"}</div>)}
              {busy && i === entries.length - 1 && <span className="dev-terminal-writing" aria-hidden="true" />}
            </div>
          </div>
        ))}
        {entries.length === 0 && <div className="dev-terminal-empty">Type <b>help</b> to see available commands.</div>}
      </div>
      <form className="dev-terminal-form" onSubmit={(e) => { e.preventDefault(); run(text); }}>
        <span className="dev-terminal-prefix" aria-hidden="true">~/{project} <b>❯</b></span>
        <input className="dev-terminal-input" ref={input} aria-label="Terminal command" autoComplete="off" autoCapitalize="off" spellCheck={false} value={text} placeholder={busy ? "Running…" : "Type a command"} onChange={(e) => { setText(e.target.value); historyIndex.current = history.length; }} onKeyDown={keys} />
        <button type={busy ? "button" : "submit"} className="dev-terminal-run" aria-label={busy ? "Stop command" : "Run command"} title={busy ? "Stop command" : "Run command"} disabled={!busy && !text.trim()} onClick={busy ? stop : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{busy ? <rect x="6" y="6" width="12" height="12" rx="1.5" /> : <path d="M19 6v6a3 3 0 0 1-3 3H5m5-5-5 5 5 5" />}</svg>
        </button>
      </form>
      <footer className="dev-terminal-foot">
        <span className="dev-terminal-branch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M6 7.5v9M18 7.5v.5a6 6 0 0 1-6 6H6"/></svg> main</span>
        <span className="dev-terminal-status" role="status">{busy ? "Running" : "Ready"}</span>
        <button type="button" className="dev-terminal-hint" aria-label="Show available commands" disabled={busy} onClick={() => run("help")}>help <span>↵</span></button>
      </footer>
    </section>
  );
}
