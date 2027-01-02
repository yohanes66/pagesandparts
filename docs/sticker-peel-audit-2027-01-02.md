# Sticker peel integration — 2027-01-02

Baseline: 75c12fd790101371118788c9d28e6d2effff3b21 (MCP hardening and existing gallery performance improvements).

- 92 components and 8 templates; 9 Experimental entries dispersed through the feed. No changes to shared playback, navigation, worker, dependencies, WAF or rate limiter.
- Standalone React/CSS source embeds the original photographic stationery and pre-cut sticker textures; Astro's existing build extracts large data images into hashed static files. No image processing, observers or animation loops at idle. Existing gallery playback runs only while visible.
- Uploads are selected with a native input and downsampled in browser memory. At most six PNG/JPEG/WebP images, no server storage or external requests; edit removes one upload and its placement, not the source file. Unmount cancels animation and ignores late decodes.
- Build (106 pages, 0 type errors/0 warnings), SEO (105 canonicals), MCP smoke/contract/security/relevance (all 92 components, 184 standalone files compiled; 8 templates) passed.
- Actual Chrome local build, 393px and 1200px iframe viewports: 26 assertions across place/peel, synthetic local PNG upload, automatic Uploads sheet, edit of placed/unplaced uploads, return to Originals, six slots and viewport/toolbar layout. Chrome mouse drag into book, peel drag, invalid drop, background and reset also verified. Not physical Android/iPad/Safari, and no native phone file chooser tested.
- Baseline versus candidate: compressed home HTML 167,875 → 170,276 bytes (+2,401); existing Coin flip HTML 115,611 → 117,223 (+1,612); gzip of pages.gen.js 591,359 → 620,628 bytes. These are size checks, not device latency benchmarks. No new global interaction code or dependency.

## Production upload regression

The first local test did not exercise the production Content Security Policy. The production response has `img-src 'self' data:` and refuses `blob:`. In a 393px Chrome fixture with that same image policy, the previous build reproduced “This image could not be read” for all three PNG/JPEG/WebP files, with three `img-src blob` violations. The fix reads the selected raster using FileReader as a data URL, downscales it, and keeps only the resulting sticker in memory. No CSP, Worker, caching, WAF, or gallery change. No localStorage, IndexedDB or upload persistence; refresh/Reset clear the demo state. The same fixture passed PNG/JPEG/WebP, placing, removing a placed upload, repeated upload, reset, corrupt image feedback and zero CSP violations. Native Android chooser still requires physical-device verification.

## Direct deletion UX

The uploaded sticker sheet now exposes a separate X button per upload rather than Edit/Done. The button is a sibling of the drag/tap target; default stickers have no X, and a placed upload retains its X on the backing. Removing the last upload returns to Originals and the upload control. No changes to file decode, CSP, persistence, global playback, worker or dependencies. The durable `scripts/check-sticker-upload-csp.html` fixture runs on production-equivalent image policy with synthetic PNG/JPEG/WebP files, asserts separate controls, placed/unplaced deletion, repeat uploads, peel, toolbar fit and refresh clearing. Chromium 393px/1200px passed; real mouse drag followed by X also passed. Native Android/iPad picker and WebKit not independently tested in this pass.

## X only on available uploads

When a custom sticker is placed, its backing remains empty and no X appears on the sheet or notebook. Peeling returns it to the sheet and restores the separate X. The removal handler rejects placed stickers. The production-CSP fixture passed at 393px and 1200px in Chrome: available, placed, peeled and last-upload states, PNG/JPEG/WebP, repeat upload, refresh and no policy violations. No security/persistence change.
