import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";

// Some parts carry their textures inside their CSS, so they stay one TSX and one CSS file for whoever installs them.
// Here they would make every page wait for pictures it may never show, so the built pages get them as normal files.
const textures = {
  name: "textures",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      for (const file of (await readdir(dir, { recursive: true })).filter((f) => f.endsWith(".html") && !f.startsWith("previews"))) {
        const page = new URL(file, dir), html = await readFile(page, "utf8"), found = new Map();
        const lean = html.replace(/data:image\/(webp|png|jpeg|avif);base64,([A-Za-z0-9+/=]{4000,})/g, (_, type, data) => {
          const bytes = Buffer.from(data, "base64"), name = `_astro/texture.${createHash("sha256").update(bytes).digest("hex").slice(0, 10)}.${type}`;
          found.set(name, bytes);
          return `/${name}`;
        });
        if (!found.size) continue;
        for (const [name, bytes] of found) await writeFile(new URL(name, dir), bytes);
        await writeFile(page, lean);
      }
    },
  },
};

// Cloudflare sometimes needs up to 30 seconds to read a file it has no nearby copy of, and after a release that is every
// page. The Worker itself is always nearby, so it carries the pages. They share most of their styles and icons: stored
// once, all of them together are about 0.6 MB compressed. worker.js puts them back together.
const pagesInWorker = {
  name: "pages-in-worker",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const chunks = new Map(), pages = {};
      for (const file of (await readdir(dir, { recursive: true })).filter((f) => f.endsWith("index.html") && !f.startsWith("previews")).sort()) {
        const html = await readFile(new URL(file, dir), "utf8");
        const parts = html.split(/(?<=<\/(?:style|svg|script)>)|(?=<(?:style|svg|script|astro-island)\b)/).map((c) => chunks.get(c) ?? (chunks.set(c, chunks.size), chunks.size - 1));
        pages[`/${file}`.replace(/\/index\.html$/, "") || "/"] = { tag: createHash("sha256").update(html).digest("hex").slice(0, 16), parts };
      }
      // The Worker's own answers do not get the headers from public/_headers.
      const rules = (await readFile(new URL("./public/_headers", import.meta.url), "utf8")).match(/^\/\*\n((?: +.+\n)+)/m)[1];
      const headers = Object.fromEntries(rules.trim().split("\n").map((line) => line.trim().split(/: (.*)/).slice(0, 2)));
      await writeFile(new URL("./pages.gen.js", import.meta.url), `export const headers = ${JSON.stringify(headers)};\nexport const pages = ${JSON.stringify(pages)};\nexport const chunks = ${JSON.stringify([...chunks.keys()])};\n`);
    },
  },
};

export default defineConfig({
  site: "https://pagesandparts.web.id",
  integrations: [react(), textures, pagesInWorker],
  // Astro pages are revalidated on navigation so a deployment cannot mix a
  // prefetched HTML document with the next release’s hashed assets.
  // Desktop uses a short native transition; touch navigation paints immediately.
  prefetch: false,
  // Layout styles travel with the HTML. A page waits for every stylesheet it links to, and the first request for a
  // file after a release can take many seconds, so one slow file would leave the whole page blank.
  build: { inlineStylesheets: "always" },
});
