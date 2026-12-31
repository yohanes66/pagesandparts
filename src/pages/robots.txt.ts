import type { APIRoute } from "astro";
import { absolute } from "../seo";

export const GET: APIRoute = () => new Response(
  [
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${absolute("/sitemap.xml")}`,
    "",
  ].join("\n"),
  { headers: { "Content-Type": "text/plain; charset=utf-8" } },
);
