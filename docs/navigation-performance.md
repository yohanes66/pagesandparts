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
