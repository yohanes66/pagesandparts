import { FileExplorer, type ProjectEntry } from "../../parts/file-explorer";
import { control, type Demo } from "../demo-kit";

const entries: ProjectEntry[] = [
  { name: "src", children: [
    { name: "components", children: [
      { name: "Button.tsx", status: "modified", preview: "export function Button() {\n  return <button>Get started</button>;\n}" },
      { name: "Header.tsx", preview: "import { Button } from './Button';\nexport function Header() {\n  return <Button />;\n}" },
    ] },
    { name: "App.tsx", preview: "import { Header } from './components/Header';\nexport default function App() {\n  return <Header />;\n}" },
    { name: "index.css", status: "added", preview: ":root {\n  color-scheme: dark;\n  font-family: system-ui;\n}" },
  ] },
  { name: "public", children: [{ name: "favicon.svg", preview: '<svg viewBox="0 0 24 24">\n  <circle cx="12" cy="12" r="9" />\n</svg>' }] },
  { name: "package.json", preview: '{\n  "name": "northstar",\n  "private": true,\n  "type": "module"\n}' },
  { name: "tsconfig.json", preview: '{\n  "compilerOptions": { "strict": true },\n  "include": ["src"]\n}' },
];

export const demo: Demo = {
  tag: "FileExplorer",
  fixed: ['project="northstar"', "entries={entries}", 'startOpen={["src"]}', 'startSelected="src/App.tsx"'],
  size: [24, 26],
  controls: {
    duration: control("Folder motion", 100, 600, 20, 240, "ms"),
    indent: control("Tree indent", .65, 1.65, .1, 1.05, "em"),
  },
  easing: [.23, 1, .32, 1],
  auto: async (h, v) => {
    await h.click('[data-fx-path="src/components"]'); await h.wait(v.duration + 500);
    await h.click('[data-fx-path="src/components/Button.tsx"]'); await h.wait(1100);
    await h.type(".fx-search-input", "config"); await h.wait(450);
    await h.click('[data-fx-path="tsconfig.json"]'); await h.wait(1100);
    await h.click(".fx-clear-search"); await h.wait(350);
    await h.click('[data-fx-path="src/components"]'); await h.wait(v.duration + 350);
    await h.click('[data-fx-path="src/App.tsx"]'); await h.wait(1000);
  },
  render: v => <FileExplorer project="northstar" entries={entries} startOpen={["src"]} startSelected="src/App.tsx" duration={v.duration} indent={v.indent}/>,
};
