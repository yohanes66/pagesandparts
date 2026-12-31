import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { items, href } from "../src/content.ts";
import { absolute, cover, pagePaths } from "../src/seo.ts";

const expected = [...pagePaths, ...items.map(href)].map(absolute);
const read = (path) => readFile(new URL(`../dist${path}`, import.meta.url), "utf8");
const xml = await read("/sitemap.xml");
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert.deepEqual(urls, expected);
assert.equal(new Set(urls).size, urls.length);
const robots = await read("/robots.txt");
assert.match(robots, /User-agent: \*\nAllow: \//);
assert(robots.includes(`Sitemap: ${absolute("/sitemap.xml")}`));
const llms = await read("/llms.txt");
const titles = new Set();
const descriptions = new Set();
for (const url of expected) {
  const path = new URL(url).pathname.replace(/\/$/, "");
  const html = await read(path + "/index.html");
  const head = html.split("</head>")[0];
  const title = head.match(/<title>(.*?)<\/title>/)?.[1];
  const meta = (key) => {
    const row = [...head.matchAll(/<meta\s[^>]+>/g)].find(([line]) => line.includes(`name="${key}"`) || line.includes(`property="${key}"`));
    return row?.[0].match(/content="([^"]*)"/)?.[1];
  };
  assert(title && !titles.has(title), `Missing/duplicate title: ${path}`);
  titles.add(title);
  const description = meta("description");
  assert(description && !descriptions.has(description), `Missing/duplicate description: ${path}`);
  descriptions.add(description);
  assert(head.includes(`<link rel="canonical" href="${url}">`), `Canonical mismatch: ${path}`);
  assert.equal(meta("og:url"), url);
  assert.equal(meta("og:title"), title);
  assert.equal(meta("og:description"), description);
  assert.equal(meta("og:image"), absolute(cover.path));
  assert.equal(meta("og:image:width"), String(cover.width));
  assert.equal(meta("og:image:height"), String(cover.height));
  assert.equal(meta("og:image:type"), "image/jpeg");
  assert.equal(meta("twitter:card"), "summary_large_image");
  assert.equal(meta("twitter:image"), absolute(cover.path));
  assert.equal(meta("robots"), "index, follow, max-image-preview:large");
  assert(meta("og:image:alt"));
  const schema = JSON.parse(head.match(/<script[^>]*id="page-schema"[^>]*>([^<]+)<\/script>/)?.[1] ?? "");
  assert.equal(schema["@context"], "https://schema.org");
  const graph = schema["@graph"];
  assert(graph.some(node => node.url === url && node["@id"].endsWith("#webpage")));
  if (items.some(item => absolute(href(item)) === url)) {
    assert(graph.some(node => node["@type"] === "SoftwareSourceCode"));
    assert(graph.some(node => node["@type"] === "BreadcrumbList"));
  }
  assert(llms.includes(url), `Missing llms link: ${url}`);
  assert(/<h1\b/.test(html), `Missing h1: ${path}`);
}
const jpeg = await readFile(new URL(`../dist${cover.path}`, import.meta.url));
assert.equal(jpeg.readUInt16BE(0), 0xffd8);
assert(jpeg.length < 500_000);
let dimensions;
for (let i = 2; i < jpeg.length;) {
  const marker = jpeg.readUInt16BE(i);
  const length = jpeg.readUInt16BE(i + 2);
  if ([0xffc0, 0xffc1, 0xffc2].includes(marker)) {
    dimensions = [jpeg.readUInt16BE(i + 7), jpeg.readUInt16BE(i + 5)];
    break;
  }
  i += 2 + length;
}
assert.deepEqual(dimensions, [cover.width, cover.height]);
assert.match(await read("/404.html"), /name="robots" content="noindex, follow"/);
const headers = await read("/_headers");
assert.match(headers, /\/previews\/\*\n  X-Robots-Tag: noindex, follow/);
assert.match(headers, /\/mcp-code\/\*\n  X-Robots-Tag: noindex/);
console.log(`SEO check passed: ${expected.length} canonical pages, distinct metadata, JSON-LD, robots, sitemap, llms.txt and 1200×630 JPEG.`);
