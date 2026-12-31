import type { APIRoute } from "astro";
import { items, href } from "../content";
import { absolute, pagePaths } from "../seo";

const xml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const GET: APIRoute = () => {
  // Only canonical public pages, not query filters, embedded demos or API endpoints.
  const urls = [...pagePaths, ...items.map(href)];
  const body = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((path) => `  <url><loc>${xml(absolute(path))}</loc></url>`).join("\n") +
    '\n</urlset>\n';
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
