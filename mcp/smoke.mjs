// Local-only smoke test against the actual Worker handler, using built static assets.
// No Cloudflare account, network requests or AI API are involved.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import worker from "../worker.js";
import { site } from "../src/content.ts";

const origin = "http://localhost:8787";
const env = {
  MCP_RATE_LIMITER: { limit: async () => ({ success: true }) },
  ASSETS: {
    async fetch(request) {
      const path = new URL(request.url).pathname;
      try {
        const body = await readFile(new URL(`../dist${path}`, import.meta.url));
        return new Response(body, { headers: { "Content-Type": path.endsWith(".json") ? "application/json" : "application/octet-stream" } });
      } catch { return new Response("Not found", { status: 404 }); }
    },
  },
};
let id = 0;
async function rpc(method, params, host = origin) {
  const res = await worker.fetch(new Request(host + "/mcp", {
    method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json, text/event-stream", "MCP-Protocol-Version": "2025-06-18" },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
  }), env);
  const body = await res.text();
  assert.equal(res.status, 200, body.slice(0, 200));
  const message = body.startsWith("{") ? JSON.parse(body) : JSON.parse(body.split("\n").find((line) => line.startsWith("data: ")).slice(6));
  assert(!message.error, JSON.stringify(message.error));
  return message.result;
}
async function tool(name, args) {
  const ret = await rpc("tools/call", { name, arguments: args });
  assert(!ret.isError, ret.content[0].text);
  return JSON.parse(ret.content[0].text);
}
const init = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "local-smoke", version: "1" } });
assert.equal(init.serverInfo.name, "pages-and-parts");
assert.equal(site.url, "https://pagesandparts.web.id");
assert(site.mcpLegacyUrls.includes("https://pagesandparts.yohanesnico50.workers.dev"));
for (const host of [site.url, ...site.mcpLegacyUrls]) {
  const ready = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "domain-smoke", version: "1" } }, host);
  assert.equal(ready.serverInfo.websiteUrl, site.url);
  const response = await rpc("tools/call", { name: "get_component", arguments: { slug: "swap-card", include_source: false } }, host);
  assert(!response.isError);
  const metadata = JSON.parse(response.content[0].text);
  assert(metadata.preview_url.startsWith(site.url + "/"));
  assert(metadata.files_url.startsWith(site.url + "/"));
  const cors = await worker.fetch(new Request(host + "/mcp", { method: "OPTIONS", headers: { Origin: host } }), env);
  assert.equal(cors.status, 204);
  assert.equal(cors.headers.get("Access-Control-Allow-Origin"), host);
}
console.log("Canonical and legacy MCP endpoints, metadata and CORS verified.");

const { tools } = await rpc("tools/list", {});
assert.deepEqual(tools.map((tool) => tool.name).sort(), ["get_component", "get_template", "list_templates", "search_components"]);
assert(tools.every((tool) => tool.annotations.readOnlyHint));
const search = await tool("search_components", { query: "crypto dashboard", limit: 6 });
assert(search.results.length > 0 && search.results.length <= 6);
console.log("Search:", search.results.map((c) => c.slug).join(", "));
const component = await tool("get_component", { slug: "swap-card" });
assert.equal(component.files.length, 2);
assert(component.files[0].content.includes("SwapCard"));
assert(component.license_text.includes("MIT License"));
console.log("Source:", component.files.map((f) => f.path).join(", "));
const experimental = await tool("search_components", { type: "Experimental" });
assert.equal(experimental.total, 9);
assert.deepEqual(experimental.results.map((part) => part.slug).sort(), ["coin-flip", "hoop-upload", "hourglass-loader", "paper-shredder", "patch-bay", "photo-zine", "sticker-peel", "toilet-delete", "vinyl-scrubber"]);
for (const part of experimental.results) {
  const source = await tool("get_component", { slug: part.slug });
  assert.equal(source.files.length, 2);
  assert(source.files.every((file) => file.content.length > 0));
}
console.log("Experimental: all nine components discoverable with complete source.");
// Production image policy permits same-origin and data: raster images, not blob: URLs.
// File uploads must decode locally without adding image origins or relaxing the CSP.
const sticker = await tool("get_component", {slug:"sticker-peel"});
const stickerSource = sticker.files[0].content;
assert(stickerSource.includes("readAsDataURL(file)") && !stickerSource.includes("URL.createObjectURL("), "Sticker upload must respect production image CSP");
assert(!stickerSource.includes("localStorage") && !stickerSource.includes("indexedDB"), "Sticker uploads must remain session-only");

const booster = await tool("get_component", {slug:"booster-pack"});
assert.equal(booster.topic,"Game");assert.equal(booster.type,"Cards");
assert(booster.files[0].content.includes("BoosterPack") && booster.files[0].content.includes("setTear") && booster.files[0].content.includes("revealEpic"));
assert(booster.files[1].content.includes("bp-card-extract") && booster.files[1].content.includes("bp-pack-top-free"));
const zine = await tool("get_component", {slug:"photo-zine"});
assert(zine.files[0].content.includes("paperMesh") && zine.files[0].content.includes("grip.vertical"));
assert(zine.input.includes("vertically or diagonally"));
const dev = await tool("search_components", {topic:"Developer tools"});
assert.equal(dev.total, 3);
assert.deepEqual(dev.results.map(part => part.slug).sort(), ["code-diff","dev-terminal","file-explorer"]);
for (const slug of ["dev-terminal","code-diff","file-explorer","model-switcher"]) {
  const source = await tool("get_component", {slug});
  assert.equal(source.files.length, 2);
  assert(source.files.every(file => file.content.length > 0));
  assert.equal(source.topic, slug==="model-switcher" ? "AI" : "Developer tools");
}
const modelPicker = await tool("get_component", {slug:"model-switcher"});
assert(modelPicker.prompt.includes("GPT-6.3 Astra") && modelPicker.prompt.includes("Claude Opus 5.6"));
assert(modelPicker.files[0].content.includes("closeOnSelect") && modelPicker.files[0].content.includes("onAddModel") && modelPicker.files[0].content.includes("ModelComposer") && modelPicker.files[0].content.includes("EffortTrack") && modelPicker.files[1].content.includes("flex-direction:column") && modelPicker.files[1].content.includes("model-effort-axis") && !modelPicker.files[1].content.includes("grid-template-columns:repeat(2"));
console.log("Developer and AI component source verified.");
// Labeled gallery actions must not collapse to icon-sized circles on WebKit.
const demoStyles = await readFile(new URL("../src/components/demos.css", import.meta.url), "utf8");
const textAction = demoStyles.match(/\.demo-btn\s*\{([^}]*)\}/)?.[1] ?? "";
for (const rule of ["-webkit-appearance: none", "display: block", "flex: 0 0 auto", "width: calc(var(--demo-label-text", "text-align: center", "min-width: calc(var(--demo-label-text", "white-space: nowrap"]) assert(textAction.includes(rule), "Missing intrinsic demo button sizing: "+rule);
const kit = await readFile(new URL("../src/components/demo-kit.tsx", import.meta.url), "utf8");
// WebKit keeps wrong text sizes in tiles it skipped, so skipping is for the other browsers only.
const tileStyles = await readFile(new URL("../src/components/Tile.astro", import.meta.url), "utf8");
assert.equal(tileStyles.split("content-visibility: auto;").length - 1, 1, "Only one rule may skip preview art");
assert(tileStyles.includes("@supports (content-visibility: auto) and (not (font: -apple-system-body)) { .art { content-visibility: auto; } }"), "Gallery must not skip layout of preview art in Safari");
assert(kit.includes("function DemoButton") && kit.includes("--demo-label-text"), "Missing content-sized label fallback");
const templates = await tool("list_templates", {});
assert(templates.total >= 8);
const grove = await tool("get_template", { slug: "grove-hris" });
assert.equal(grove.preview_kind, "application");
assert.equal(grove.sections.length, 7);
assert(grove.setup_commands[0].includes("apps/grove-hris"));
const tunas = await tool("get_template", { slug: "tunas" });
assert.equal(tunas.preview_kind, "application");
assert.equal(tunas.sections.length, 6);
assert.equal(tunas.live_demo_url, "https://tunas-lms.vercel.app");
assert(tunas.setup_commands[0].includes("apps/tunas-lms"));
assert(tunas.integration.includes("privacy"));
const tricrest = await tool("get_template", { slug: "tricrest" });
assert.equal(tricrest.preview_kind, "application");
assert.equal(tricrest.sections.length, 6);
assert.equal(tricrest.live_demo_url, "https://tricrest.vercel.app");
assert(tricrest.setup_commands[0].includes("apps/tricrest"));
const education = await tool("list_templates", { topic: "Education" });
assert(education.results.some((t) => t.slug === "tunas"));
const lms = await tool("list_templates", { query: "LMS" });
assert(lms.results.some((t) => t.slug === "tunas"));
const t = await tool("get_template", { slug: "scalar" });
assert(t.setup_commands[0].includes("degit") && t.sections.length > 0);
console.log("Template:", t.name, t.setup_commands[0]);
const missing = await rpc("tools/call", { name: "get_component", arguments: { slug: "unknown-component" } });
assert(missing.isError);
const denied = await worker.fetch(new Request(origin + "/mcp", { method: "POST", headers: { Origin: "https://untrusted.example" } }), env);
assert.equal(denied.status, 403);
const home = await worker.fetch(new Request(origin + "/mcp-guide/index.html"), env);
assert.equal(home.status, 200);
const guideHtml = await home.text();
assert(guideHtml.includes("from your coding agent."));
assert(guideHtml.includes(site.url + "/mcp"));
assert(guideHtml.includes('rel="canonical" href="' + site.url + '/mcp-guide"'));
const film = await worker.fetch(new Request(origin + "/films/scalar.mp4", { headers: { Range: "bytes=0-19" } }), env);
assert.equal(film.status, 206);
assert.equal((await film.arrayBuffer()).byteLength, 20);
console.log("All four tools, source files, origin guard, missing slug, setup page, and video range route passed.");

// The Worker carries the pages. Each one must be the built file, byte for byte, with the security headers, and reach the Worker at all.
const { pages: carried } = await import("../pages.gen.js");
const first = JSON.parse((await readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8")).match(/"run_worker_first": (\[.*?\])/)[1]);
assert(Object.keys(carried).length > 100);
for (const path of Object.keys(carried)) {
  const res = await worker.fetch(new Request(origin + path), { ASSETS: { fetch: () => assert.fail(`${path} was read from the file store`) } });
  assert.equal(await res.text(), await readFile(new URL(`../dist${path}/index.html`, import.meta.url), "utf8"), `${path} differs from the build`);
  assert(res.headers.get("Content-Security-Policy")?.includes("default-src 'self'") && res.headers.get("X-Content-Type-Options") === "nosniff", `${path} misses security headers`);
  const again = await worker.fetch(new Request(origin + path, { headers: { "If-None-Match": `W/${res.headers.get("ETag")}` } }), env);
  assert.equal(again.status, 304);
  assert(first.some((rule) => rule.endsWith("*") ? path.startsWith(rule.slice(0, -1)) : path === rule), `${path} does not reach the Worker`);
}
console.log(`${Object.keys(carried).length} pages are served by the Worker.`);

// A browser can keep a missing hashed CSS asset in cache across deployments.
// Every generated page must include layout CSS in the same HTML response.
const dist = new URL("../dist/", import.meta.url);
const pages = (await readdir(dist, { recursive: true })).filter((file) => file.endsWith(".html"));
assert(pages.length > 80);
for (const page of pages) {
  const html = await readFile(new URL(page, dist), "utf8");
  assert(!/<link\b[^>]*rel=["']stylesheet["'][^>]*>/i.test(html), `${page} depends on an external stylesheet`);
  if (page.startsWith("previews/")) {
    assert(/<style[^>]*>[\s\S]*?--surface:/.test(html), `${page} missing app layout CSS`);
    assert(!/<script[^>]+src=/i.test(html), `${page} requires a separate JS asset`);
  } else assert(/<style[^>]*>[\s\S]*?--page:/.test(html), `${page} is missing inline layout styles`);
}
console.log(`${pages.length} HTML pages have self-contained layout CSS.`);

// The mixed gallery should not clump website/app templates in neighboring cards.
const galleryHtml = await readFile(new URL("index.html", dist), "utf8");
const galleryKinds = [...galleryHtml.matchAll(/<li\b[^>]*data-kind="(template|component)"/g)].map(match => match[1]);
const templatePositions = galleryKinds.flatMap((kind, index) => kind === "template" ? [index] : []);
assert.equal(templatePositions.length, templates.total);
assert(templatePositions.every((position, index) => !index || position - templatePositions[index - 1] >= 7), "Mixed feed templates must stay spaced apart");
console.log("Mixed feed: template spacing verified.", templatePositions);
// Editorial first impression: landing page opens the mixed feed, priority
// topics dominate its first screenful, and unusual components are dispersed.
const tiles = [...galleryHtml.matchAll(/<li\b[^>]*data-kind="(?:template|component)"[^>]*>/g)].map(([tag]) => Object.fromEntries([...tag.matchAll(/data-(kind|name|type|topic)="([^"]*)"/g)].map(([, key, value]) => [key, value])));
assert.equal(tiles.length, templates.total + (await tool("search_components", {})).total);
assert.equal(new Set(tiles.map(t => t.name)).size, tiles.length);
assert.equal(tiles[0].name, "Scalar", "The first gallery card must be a landing page");
assert(tiles.slice(0, 24).filter(t => t.kind === "component").every(t => ["Game", "AI", "Dashboard"].includes(t.topic)), "Opening cards must be Game, AI or Dashboard");
const experiments = tiles.flatMap((t, index) => t.type === "Experimental" ? [index] : []);
assert.equal(experiments.length, 9);
assert(experiments[0] >= 24 && experiments.every((position, i) => !i || position - experiments[i - 1] >= 6), "Experimental cards must stay out of the opening and spread through the feed");
console.log("Editorial gallery order verified.", experiments);
const loader = await tool("get_component", { slug: "hourglass-loader" });
assert(loader.files[0].content.includes("auto = true") && !loader.files[0].content.includes("hg-action"), "Hourglass must autoplay without CTA");
assert(loader.input.startsWith("None."), "MCP must describe the automatic loader");


// All gallery film, poster and app iframe URLs carry the actual file content hash.
for (const slug of ["tricrest", "tunas", "grove-hris"]) {
  const page = await readFile(new URL(`templates/${slug}/index.html`, dist), "utf8");
  for (const asset of [`films/${slug}-s.mp4`, `films/${slug}.webp`, ...(slug !== "grove-hris" ? [] : [`previews/${slug}/`])]) {
    const file = asset.endsWith("/") ? asset + "index.html" : asset;
    const hash = createHash("sha256").update(await readFile(new URL(file, dist))).digest("hex").slice(0,16);
    const url = `/${asset}?v=${hash}`;
    assert(page.includes(url), `${slug} detail stale/missing version: ${url}`);
    if (!asset.startsWith("previews/")) assert(galleryHtml.includes(url), `${slug} gallery stale/missing version: ${url}`);
  }
}
assert.equal((await worker.fetch(new Request(origin + "/films/scalar.mp4"), env)).headers.get("Cache-Control"), "public, max-age=0, must-revalidate");
console.log("Content-addressed dashboard tours, posters and standalone previews verified.");

// The footer is shared by all gallery, detail and MCP pages: links stay useful
// regardless of route-specific layout.
for (const page of pages.filter((page) => !page.startsWith("previews/"))) {
  const html = await readFile(new URL(page, dist), "utf8");
  assert(/<footer\b[^>]*class="site-footer[^"]*"[^>]*id="end"/.test(html), `${page} missing global footer or render anchor`);
  const footer = html.match(/<footer\b[^>]*class="site-footer[^"]*"[^>]*id="end"[^>]*>[\s\S]*?<\/footer>/)?.[0] ?? "";
  for (const path of ["/templates", "/components", "/mcp-guide"]) assert(footer.includes(`href="${path}"`), `${page} missing footer link ${path}`);
  assert(/<header\b[^>]*id="top"/.test(html), `${page} missing global header target`);
  assert(!footer.includes('href="#top"'), `${page} redundant footer back-to-top link`);
  assert(footer.includes("footer-signature") && footer.includes("Request a template or part"), `${page} missing editorial footer signature or request action`);
  assert(html.includes('href="/favicon.svg?v=5"'), `${page} missing updated favicon URL`);
}
console.log("Global footer navigation and anchors verified.");

// Keep the inline mark and favicon geometry identical in every future release.
const markPaths = (svg) => [...svg.matchAll(/<path[^>]*?\bd="([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(markPaths(await readFile(new URL("../src/assets/logo.svg", import.meta.url), "utf8")), markPaths(await readFile(new URL("favicon.svg", dist), "utf8")));
console.log("Script monogram and favicon geometry match.");
assert(galleryHtml.includes('aria-label="Pages &amp; Parts"') && !galleryHtml.includes('signature-mark'), "Header and footer use the full wordmark without a second mark");
