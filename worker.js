import { handleMcp } from "./mcp/server.ts";
import { chunks, headers as pageHeaders, pages } from "./pages.gen.js"; // Written by the build, see astro.config.mjs.

// Cloudflare's file hosting always sends a whole file. Videos need parts of it: Safari refuses to play without,
// and no browser can jump to a section. This runs for /films/* and for the pages, with /mcp dispatched separately.
// Everything else is served as a plain file.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === "/mcp" || path === "/mcp/") return handleMcp(request, env);
    const page = Object.hasOwn(pages, path) && (request.method === "GET" || request.method === "HEAD") && pages[path];
    if (page) {
      const tag = `"${page.tag}"`;
      const headers = { ...pageHeaders, "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache, max-age=0, must-revalidate", ETag: tag };
      // Compression on the way turns the tag into W/"…".
      if (request.headers.get("If-None-Match")?.includes(tag)) return new Response(null, { status: 304, headers });
      return new Response(request.method === "HEAD" ? null : page.parts.map((i) => chunks[i]).join(""), { headers });
    }
    if (!path.startsWith("/films/")) return env.ASSETS.fetch(request);
    const file = await env.ASSETS.fetch(new Request(request.url, { method: request.method }));
    if (!file.ok) return file;
    const headers = new Headers(file.headers);
    headers.set("Accept-Ranges", "bytes");
    headers.set("Cache-Control", url.searchParams.has("v") ? "public, max-age=86400" : "public, max-age=0, must-revalidate");

    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") ?? "");
    if (!range || (!range[1] && !range[2]) || request.method !== "GET") return new Response(file.body, { headers });

    // ponytail: reads the whole file to cut a piece out. Fine for films of a few MB, move them to R2 when they get large.
    const bytes = await file.arrayBuffer();
    const size = bytes.byteLength;
    // "bytes=-500" means the last 500.
    const from = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const to = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (from > to) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    headers.set("Content-Range", `bytes ${from}-${to}/${size}`);
    headers.set("Content-Length", String(to - from + 1));
    return new Response(bytes.slice(from, to + 1), { status: 206, headers });
  },
};
