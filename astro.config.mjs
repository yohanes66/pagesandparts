import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://pagesandparts.web.id",
  integrations: [react(), { name: "preview-hydration", hooks: { "astro:config:setup": ({ addClientDirective }) => addClientDirective({ name: "preview", entrypoint: "./src/integrations/preview-directive.ts" }) } }],
  // Astro pages are revalidated on navigation so a deployment cannot mix a
  // prefetched HTML document with the next release’s hashed assets.
  // Desktop uses a short native transition; touch navigation paints immediately.
  prefetch: false,
  // Inline small critical chunks only. Large shared component styles are hashed
  // and reused by the browser rather than repeated in every document. HTML and
  // /_astro assets already revalidate, so stale release URLs are not cached.
  build: { inlineStylesheets: "auto" },
});
