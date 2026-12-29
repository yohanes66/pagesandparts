import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  integrations: [react()],
  // Astro pages are revalidated on navigation so a deployment cannot mix a
  // prefetched HTML document with the next release’s hashed assets.
  // Native view transitions remain enabled in Base.astro.
  prefetch: false,
});
