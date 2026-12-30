import { defineMiddleware } from "astro:middleware";

/** Runs at build time. The feed shows every part at once, so their pictures wait until you scroll near them.
    Done here and not in the parts, because the code people copy should not depend on how this site uses it. */
export const onRequest = defineMiddleware(async (_, next) => {
  const page = await next();
  if (!page.headers.get("Content-Type")?.includes("text/html")) return page;
  const html = (await page.text()).replace(/<astro-island\b[^>]*client="visible"[^]*?<\/astro-island>/g, (tile) =>
    tile.replace(/<link rel="preload" as="image"[^>]*>/g, "").replaceAll("<img ", '<img loading="lazy" '));
  return new Response(html, page);
});
