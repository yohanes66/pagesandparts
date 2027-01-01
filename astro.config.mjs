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

export default defineConfig({
  site: "https://pagesandparts.web.id",
  integrations: [react(), textures],
  // Astro pages are revalidated on navigation so a deployment cannot mix a
  // prefetched HTML document with the next release’s hashed assets.
  // Desktop uses a short native transition; touch navigation paints immediately.
  prefetch: false,
  // Layout styles travel with the HTML. A page waits for every stylesheet it links to, and the first request for a
  // file after a release can take many seconds, so one slow file would leave the whole page blank.
  build: { inlineStylesheets: "always" },
});
