// Produces a cache-safe single-file static preview of a Vite app.
// Usage: node scripts/sync-app-preview.mjs <app-dist> <preview-slug>
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { basename, resolve } from "node:path";
const [dist, slug] = process.argv.slice(2);
if (!dist || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug ?? "")) throw new Error("Supply a Vite dist directory and preview slug.");
const root = resolve(dist), output = resolve("public/previews", slug);
let html = await readFile(resolve(root, "index.html"), "utf8");
const script = html.match(/<script\s+type="module"[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/script>/);
const stylesheet = html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
if (!script || !stylesheet) throw new Error("Expected a single bundled Vite entry and stylesheet.");
const asset = (ref) => resolve(root, "assets", basename(ref));
const js = await readFile(asset(script[1]), "utf8");
let css = await readFile(asset(stylesheet[1]), "utf8");
for (const match of css.matchAll(/url\(([^)]+)\)/g)) {
  const ref = match[1].replace(/^['"]|['"]$/g, "");
  if (ref.startsWith("data:")) continue;
  if (!ref.endsWith(".woff2")) throw new Error(`Unexpected referenced asset: ${ref}`);
  const file = await readFile(asset(ref));
  css = css.replace(match[0], `url(data:font/woff2;base64,${file.toString("base64")})`);
}
html = html.replace(script[0], () => `<script type="module">\n${js.replace(/<\/script/gi, "<\\/script")}\n</script>`);
html = html.replace(stylesheet[0], () => `<style>\n${css}\n</style>`);
if (/<script[^>]+src=|<link[^>]+rel="stylesheet"/i.test(html)) throw new Error("Preview still depends on a separate entry asset.");
await mkdir(output, { recursive: true });
await writeFile(resolve(output, "index.html"), html);
const fontLicense = await readFile(resolve(root,"fonts/OFL.txt"),"utf8");
await writeFile(resolve(output,"FONT-LICENSE.txt"),fontLicense);
console.log(`Hosted preview: ${slug} — ${Buffer.byteLength(html)} bytes`);
