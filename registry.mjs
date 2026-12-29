// Writes registry.json, which the shadcn CLI reads from GitHub. Runs before every build.
import { writeFileSync } from "node:fs";
import { components, site } from "./src/content.ts";

const file = (name) => ({ path: `src/parts/${name}`, type: "registry:file", target: `~/components/${name}` });
writeFileSync("registry.json", `${JSON.stringify({
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "pagesandparts",
  homepage: `https://github.com/${site.components}`,
  items: components.map((c) => ({ name: c.slug, type: "registry:item", title: c.name, description: c.description, files: [file(`${c.file}.tsx`), file(`${c.file}.css`)] })),
}, null, 2)}\n`);
