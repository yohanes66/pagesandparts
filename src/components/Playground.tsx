import { Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { installPreviewTouchInput } from "./touch-input";
import icons from "./icons.json";
import { Demo, defaults, useDemo } from "./Demo";

const backdrops = Object.entries(import.meta.glob<{ src: string }>("../assets/backdrops/*.webp", { eager: true, import: "default" }))
  .map(([path, image]) => ({ name: path.split("/").pop()!.replace(".webp", ""), src: image.src }));

const Icon = ({ name, size = 18 }: { name: keyof typeof icons; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-icon={name}>
    <path d={icons[name]} />
    {name === "copy" && <path className="tick" d={icons.check} />}
  </svg>
);

type Props = {
  slug: string;
  file: string;
  backdrop: string;
  prompt: string;
  /** Slots filled by the Astro page. */
  head?: ReactNode;
  states?: ReactNode;
  children?: ReactNode;
};

export const Playground = (props: Props) => <Suspense><Board {...props} /></Suspense>;

function Board({ slug, file, backdrop, prompt, head, states, children }: Props) {
  const part = useDemo(slug);
  const [values, setValues] = useState(() => defaults(part));
  const [run, setRun] = useState(0);
  const [slow, setSlow] = useState(false);
  const [bg, setBg] = useState(() => backdrops.findIndex((b) => b.name === backdrop));
  const [was, setWas] = useState(bg);
  const [tab, setTab] = useState("Usage");
  const [sources, setSources] = useState<Record<string, string>>({});
  const [sourceStatus, setSourceStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const sourceRequest = useRef<Promise<void> | null>(null);
  const readSource = () => {
    if (sourceRequest.current || sourceStatus === "ready") return;
    setSourceStatus("loading");
    sourceRequest.current = fetch(`/mcp-code/${encodeURIComponent(slug)}.json`)
      .then(r => { if (!r.ok) throw Error("Source unavailable"); return r.json(); })
      .then((data: {files: {path: string; content: string}[]}) => {
        const next = Object.fromEntries(data.files.map(f => [f.path.split("/").pop()!, f.content]));
        if (typeof next[`${file}.tsx`] !== "string" || typeof next[`${file}.css`] !== "string") throw Error("Source unavailable");
        setSources(next); setSourceStatus("ready");
      })
      .catch(() => setSourceStatus("error"))
      .finally(() => { sourceRequest.current = null; });
  };
  const chooseTab = (name: string) => {
    setTab(name);
    if (name.endsWith(".tsx") || name.endsWith(".css")) readSource();
  };
  const board = useRef<HTMLDivElement>(null);
  const [debug, setDebug] = useState<string[] | null>(null);
  useEffect(() => {
    const root = board.current!;
    // Optional local-only recorder for the owner's physical iPad. Nothing is
    // sent to a server and there is no UI change on normal URLs.
    const tracing = new URLSearchParams(location.search).has("touchdebug");
    if (tracing) setDebug(["Touch trace ready"]);
    return installPreviewTouchInput(root, tracing ? line => setDebug(previous => [...(previous ?? []), line].slice(-14)) : undefined);
  }, []);

  const timed = Object.values(part.controls).some((c) => c.unit === "ms");
  const played = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, slow && part.controls[k].unit === "ms" ? v * 4 : v]));

  const props = [...part.fixed, ...Object.entries(values).map(([k, v]) => `${k}={${v}}`)];
  const tag = `<${part.tag}\n${props.map((p) => `  ${p}\n`).join("")}/>`;
  const usage = `import { ${part.tag} } from "./${file}";\n\n${tag}`;
  const sourceView = (name: string) => sources[name] !== undefined
    ? <Source code={sources[name]}/>
    : <div className="source-status" role="status">{sourceStatus === "error" ? <>Could not load source. <button type="button" onClick={readSource}>Try again</button></> : "Loading source…"}</div>;
  const tabs: Record<string, { code?: string; view: ReactNode }> = {
    Usage: { code: usage, view: <Usage code={usage} /> },
    [`${file}.tsx`]: { code: sources[`${file}.tsx`], view: sourceView(`${file}.tsx`) },
    [`${file}.css`]: { code: sources[`${file}.css`], view: sourceView(`${file}.css`) },
    Prompt: { code: prompt, view: <p className="prompt">{prompt}</p> },
  };

  return (
    <div className="detail" ref={board}>
      <div className="left">
        <div className={`stage c-${backdrops[bg].name.split("-")[0]}`} data-part={slug}>
          {/* The old one stays underneath until the new one has faded in. */}
          <img className="backdrop" src={backdrops[was].src} alt="" />
          {bg !== was && <img className="backdrop fresh" key={bg} src={backdrops[bg].src} alt="" onAnimationEnd={() => setWas(bg)} />}
          {/* `start` is only read when a part mounts, so changing it has to mount a new one. */}
          <Demo auto slug={slug} values={played} key={`${run}-${values.start}`} />
          <div className="toolbar" role="group" aria-label="Preview">
            <button type="button" onClick={() => setRun(run + 1)}><Icon name="replay" size={16} />Reset</button>
            {timed && <button type="button" aria-pressed={slow} onClick={() => setSlow(!slow)}>0.25x</button>}
            <button type="button" onClick={() => setBg((bg + 1) % backdrops.length)}><Icon name="sun" size={16} />Background</button>
          </div>
        </div>
        {debug && <aside aria-label="Local touch diagnostics" style={{ padding: 12, borderRadius: 10, background: "var(--sunken)", fontSize: 12 }}>
          <strong>Local touch trace (last 14 events)</strong>
          <pre style={{ marginTop: 8, overflowWrap: "anywhere", whiteSpace: "pre-wrap", fontFamily: "monospace", lineHeight: 1.5 }}>{debug.join("\n")}</pre>
        </aside>}
        {states}
        <div className="code">
          <div className="code-bar">
            <div className="code-tabs seg" role="group" aria-label="File">
              {Object.keys(tabs).map((name) => (
                <button type="button" key={name} aria-pressed={name === tab} onClick={() => chooseTab(name)}>{name}</button>
              ))}
            </div>
            <button type="button" className="code-copy" disabled={tabs[tab].code === undefined} data-copy={tabs[tab].code}><Icon name="copy" size={16} /><span className="flip-word"><span>Copy</span><span aria-hidden="true">Copied</span></span></button>
          </div>
          {/* The key matters: Astro slots never re-render, so each tab needs its own element. */}
          <div className="code-view" key={tab} tabIndex={0} role="region" aria-label={tab}>{tabs[tab].view}</div>
        </div>
      </div>

      <div className="side">
        {head}
        <section className="tune">
          <h2 className="title">Tune it</h2>
          {part.easing && <Curve points={part.easing} />}
          {Object.entries(part.controls).map(([key, c]) => (
            <label key={key}>
              <span>{c.label}<output>{`${values[key]} ${c.unit}`.trim()}</output></span>
              <input
                type="range"
                min={c.min}
                max={c.max}
                step={c.step}
                value={values[key]}
                style={{ "--at": (values[key] - c.min) / (c.max - c.min) } as CSSProperties}
                onChange={(e) => setValues({ ...values, [key]: +e.target.value })}
              />
            </label>
          ))}
          <button type="button" className="btn" data-copy={tag}>Copy these values <Icon name="copy" /></button>
        </section>
        {children}
      </div>
    </div>
  );
}

/** Colours the strings and numbers. The real source files are highlighted by Shiki at build time. */
const Usage = ({ code }: { code: string }) => (
  <pre><code>{code.split(/("[^"]*"|\b\d+(?:\.\d+)?\b)/).map((s, i) => (i % 2 ? <span key={i} className={s[0] === '"' ? "str" : "num"}>{s}</span> : s))}</code></pre>
);

// Keep source on demand and render plain React text, never inject executable HTML.
const Source = ({ code }: { code: string }) => <pre><code>{code.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:const|let|return|function|import|export|type|interface|if|else|new|async|await|true|false|null|undefined)\b|\b\d+(?:\.\d+)?\b)/g).map((s,i) => i % 2 ? <span key={i} className={s[0] === '"' || s[0] === "'" ? "str" : /^\d/.test(s) ? "num" : "kw"}>{s}</span> : s)}</code></pre>;

function Curve({ points: [x1, y1, x2, y2] }: { points: [number, number, number, number] }) {
  const at = (x: number, y: number) => `${30 + 280 * x} ${108 - 84 * y}`;
  return (
    <div className="curve" aria-hidden="true">
      <svg viewBox="0 0 340 132">
        <path d={`M${at(0, 0)}C${at(x1, y1)} ${at(x2, y2)} ${at(1, 1)}`} fill="none" stroke="var(--curve)" strokeWidth="3" />
        <circle cx="30" cy="108" r="5" fill="var(--curve)" />
        <circle cx="310" cy="24" r="5" fill="var(--curve)" />
      </svg>
    </div>
  );
}
