import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://pagesandparts.web.id",
  integrations: [react()],
  // Astro pages are revalidated on navigation so a deployment cannot mix a
  // prefetched HTML document with the next release’s hashed assets.
  // Native view transitions remain enabled in Base.astro.
  prefetch: false,
  // Layout styles travel with the HTML. A cached 404 for a previous release
  // must never make a refreshed page appear as unstyled HTML.
  build: { inlineStylesheets: "always" },
});
