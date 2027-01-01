# Navigation performance – 1 January 2027

A reproducible local test used the production Astro build, Chromium headless 131 at 393 × 850, 4× CPU slowdown, 3 Mbps download, 100 ms network latency, and a single touch at the centre of the gallery tile. It waited for the destination route and first contentful paint. These are simulation measurements, not physical-device or live-network RUM.

| Detail | Before tap-to-visible | After tap-to-visible | Before FCP | After FCP |
| --- | ---: | ---: | ---: | ---: |
| Hero select | 3,554 ms | 2,079 ms | 2,417 ms | 1,057 ms |
| File flush | 3,910 ms | 1,876 ms | 3,485 ms | 924 ms |
| Photo zine | 6,163 ms | 2,004 ms | 5,258 ms | 1,130 ms |

Uncompressed HTML shrank by 24% for the main gallery, 57% for Hero select, 63% for File flush, and 61% for Photo zine. Shared hashed CSS is reusable, and source code is fetched once only on selecting a source tab.

Single-tap, gallery playback limit, code fetch/copy payload, File Flush interaction, and browser Back passed at 320, 393, 768, and 1440 px. The detail Zine retains WebGL; only gallery previews use the lightweight strip renderer. SSR tiles remain clickable even before hydration.

## Gallery playback correction

The initial central-preview budget was rejected because it made visible previews static. All visible component demos and template films hydrate/play again; only offscreen media pause. The source-on-demand, progressive detail paint, shorter desktop transition and reusable styles remain. The previous timings are historical, not a claim for the corrected gallery.

## One slow file must not hold the page

Linked stylesheets made every page wait for 16 files, about 120 KB of it textures inside the CSS of four parts. On the live site a file that Cloudflare had not cached yet sometimes took 7 to 30 seconds, and then the page stayed blank. CSS is inline again, and the build moves those textures to normal files.

Tiles that are not near the screen are skipped again, except in Safari, where they only stop being painted (see `Tile.astro` and `Feed.astro`).

Local production build, Chromium, 4× CPU slowdown, 60 ms latency, 12 Mbps:

| Home page | Before | After |
| --- | ---: | ---: |
| First paint, phone | 412 ms | 196 ms |
| First paint, phone, one file takes 8 s | 8,216 ms | 216 ms |
| Scrolling, phone | 35 fps | 59 fps |
| Scrolling, desktop | 21 fps | 30 fps |

## Pages come from the Worker

After a release, or after a quiet day, Cloudflare has no nearby copy of a page. On the live site about 40% of such first requests took 4 to 30 s. Repeated requests for the same page all waited for the same slow read, so trying again does not help. The build therefore writes all pages into `pages.gen.js` and the Worker serves them. Pages share most of their styles and icons, which are stored once: about 0.6 MB compressed for all of them.
