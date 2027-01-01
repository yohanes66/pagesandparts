// Produces a cache-safe static preview of a Vite app: code, styles and fonts in one file. Pictures that are files in
// the build stay files, with a hash in their name. Such an app needs `vite build --base=/previews/<slug>/`.
// Usage: node scripts/sync-app-preview.mjs <app-dist> <preview-slug>
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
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
await rm(resolve(output, "assets"), { recursive: true, force: true });
const pictures = (await readdir(resolve(root, "assets"))).filter((file) => file.endsWith(".webp"));
if (pictures.length && !js.includes(`/previews/${slug}/assets/`)) throw new Error(`Build with --base=/previews/${slug}/ so the pictures are found.`);
if (pictures.length) await mkdir(resolve(output, "assets"));
for (const file of pictures) await copyFile(resolve(root, "assets", file), resolve(output, "assets", file));
const fontLicense = await readFile(resolve(root,"fonts/OFL.txt"),"utf8");
await writeFile(resolve(output,"FONT-LICENSE.txt"),fontLicense);
console.log(`Hosted preview: ${slug} — ${Buffer.byteLength(html)} bytes`);
