// Build-time content addressing for public files that Astro doesn't fingerprint.
// Regenerating a poster, screen tour, or standalone app changes its URL without
// touching unrelated templates, so a browser cannot replay a stale release.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const hashes = new Map();
export function versionedPublicAsset(path) {
  if (!path.startsWith("/") || !/^\/(films|previews)\//.test(path)) throw new Error(`Invalid preview asset: ${path}`);
  const file = path.endsWith("/") ? path + "index.html" : path;
  let hash = hashes.get(file);
  if (!hash) {
    hash = createHash("sha256").update(readFileSync(resolve(process.cwd(), "public", file.slice(1)))).digest("hex").slice(0, 16);
    hashes.set(file, hash);
  }
  return `${path}?v=${hash}`;
}
