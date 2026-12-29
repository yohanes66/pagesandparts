import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  integrations: [react()],
  // Loads a page when you point at its link, so the change starts at once.
  prefetch: { prefetchAll: true },
});
