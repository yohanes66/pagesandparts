# Pages & Parts

A free, open-source gallery of website and app templates and animated interface components. Preview them in the browser, tune interactions, copy the code, or retrieve it through MCP.

[Browse the gallery](https://pagesandparts.web.id/) · [Explore templates](https://pagesandparts.web.id/templates) · [Connect an agent](https://pagesandparts.web.id/mcp-guide) · [About & usage](https://pagesandparts.web.id/about)

[![Pages & Parts gallery with the current script wordmark and component previews](.github/preview.png)](https://pagesandparts.web.id/)

- **92 components.** Each one is a React file and a plain CSS file. No Tailwind, no animation library, no other dependencies.
- **8 templates.** Standalone websites, a working HR dashboard, a playful learning app, and a card duel game, with visual previews and one-command installation.
- **Made for everyone.** The components work with mouse, touch and keyboard, and calm down when someone asks for reduced motion.

## Use a component

```bash
npx shadcn@latest add yohanes66/pagesandparts/swap-card
```

This puts `swap-card.tsx` and `swap-card.css` in your `components` folder:

```tsx
import { SwapCard } from "./components/swap-card";

<SwapCard
  start={0.5}
  tokens={[
    { symbol: "ETH", name: "Ether", logo: <img src="/eth.svg" alt="" />, price: 3600 },
    { symbol: "USDC", name: "USD Coin", logo: <img src="/usdc.svg" alt="" />, price: 1 },
  ]}
/>
```

You can also copy the two files by hand. Sizes are in `em`, so a component grows and shrinks with the font size around it.

| Type | Components |
| --- | --- |
| Experimental | [Sticker peel](src/parts/sticker-peel.tsx), [Photo zine](src/parts/photo-zine.tsx), [Hourglass loader](src/parts/hourglass-loader.tsx), [File flush](src/parts/toilet-delete.tsx), [Coin flip](src/parts/coin-flip.tsx), [Hoop upload](src/parts/hoop-upload.tsx), [Vinyl scrubber](src/parts/vinyl-scrubber.tsx), [Paper shredder](src/parts/paper-shredder.tsx), [Patch bay](src/parts/patch-bay.tsx) |
| Charts & numbers | [Agent timeline](src/parts/agent-timeline.tsx), [Activity heatmap](src/parts/heat-map.tsx), [Live visitors](src/parts/live-pulse.tsx), [Context window](src/parts/context-meter.tsx), [Comparison bars](src/parts/compare-bars.tsx), [Gauge](src/parts/gauge.tsx), [Conversion funnel](src/parts/funnel.tsx), [Rolling number](src/parts/rolling-number.tsx), [Candle chart](src/parts/candle-chart.tsx), [Allocation ring](src/parts/allocation-ring.tsx), [Source trace](src/parts/source-trace.tsx), [Order book](src/parts/order-book.tsx), [Spark line](src/parts/spark-line.tsx), [Growth planner](src/parts/growth-planner.tsx), [Live ranking](src/parts/ranking.tsx) |
| Inputs | [Model switcher](src/parts/model-switcher.tsx), [Prompt box](src/parts/prompt-box.tsx), [Inventory](src/parts/inventory-grid.tsx), [Joystick](src/parts/joystick.tsx), [Date range picker](src/parts/date-range.tsx), [Seat stepper](src/parts/seat-stepper.tsx), [Invite by email](src/parts/invite-field.tsx), [Filter tokens](src/parts/filter-tokens.tsx), [Swap card](src/parts/swap-card.tsx), [Theme switch](src/parts/theme-switch.tsx), [Price alert](src/parts/price-alert.tsx), [Amount keypad](src/parts/amount-keypad.tsx), [Elastic slider](src/parts/elastic-slider.tsx), [PIN input](src/parts/pin-input.tsx) |
| Cards | [Hand of cards](src/parts/card-hand.tsx), [Approval card](src/parts/approval-card.tsx), [Hero select](src/parts/hero-select.tsx), [Slanted panels](src/parts/slant-panels.tsx), [Plan picker](src/parts/plan-picker.tsx), [Metric grid](src/parts/metric-grid.tsx), [Swipe deck](src/parts/swipe-deck.tsx), [Card carousel](src/parts/card-carousel.tsx), [Card freeze](src/parts/card-freeze.tsx), [Tilt card](src/parts/tilt-card.tsx) |
| Lists | [Setup checklist](src/parts/setup-list.tsx), [Sortable table](src/parts/data-table.tsx), [Receipt list](src/parts/receipt-list.tsx), [Reorder list](src/parts/reorder-list.tsx), [Accordion](src/parts/accordion.tsx) |
| Navigation | [File explorer](src/parts/file-explorer.tsx), [Command menu](src/parts/command-menu.tsx), [Folding side menu](src/parts/side-nav.tsx), [Workspace switcher](src/parts/workspace-switcher.tsx), [Dock](src/parts/dock.tsx), [Elastic tabs](src/parts/elastic-tabs.tsx) |
| Feedback | [Bot companion](src/parts/bot-companion.tsx), [Thinking steps](src/parts/thinking-steps.tsx), [Loot chest](src/parts/loot-chest.tsx), [Health bar](src/parts/health-bar.tsx), [Level up](src/parts/level-bar.tsx), [Reward track](src/parts/reward-track.tsx), [Combo counter](src/parts/combo-counter.tsx), [Unsaved changes bar](src/parts/save-bar.tsx), [Plan usage](src/parts/usage-meter.tsx), [Upload list](src/parts/upload-list.tsx), [Toast stack](src/parts/toast-stack.tsx), [Status pill](src/parts/status-pill.tsx) |
| Buttons | [Voice button](src/parts/voice-orb.tsx), [Dot](src/parts/dot-buddy.tsx), [Chat launcher](src/parts/chat-launcher.tsx), [Prize wheel](src/parts/prize-wheel.tsx), [Ability bar](src/parts/ability-bar.tsx), [Festive button](src/parts/festive-button.tsx), [Hold to confirm](src/parts/hold-button.tsx), [Slide to send](src/parts/slide-to-send.tsx), [Like button](src/parts/like-button.tsx), [Copy button](src/parts/copy-button.tsx) |
| Text | [Terminal](src/parts/dev-terminal.tsx), [Code diff](src/parts/code-diff.tsx), [Edit review](src/parts/edit-review.tsx), [Cited answer](src/parts/cited-answer.tsx), [Word odds](src/parts/word-odds.tsx), [Self-hiding API key](src/parts/api-key.tsx), [Streaming text](src/parts/stream-text.tsx), [Scramble text](src/parts/scramble-text.tsx) |
| Media | [Image reveal](src/parts/image-reveal.tsx), [Before and after](src/parts/before-after.tsx), [Expanding gallery](src/parts/expand-gallery.tsx) |

<details>
<summary>Preview the Experimental collection</summary>

[![Physical and tactile experimental interactions](.github/experimental.webp)](https://pagesandparts.web.id/components?type=Experimental)

</details>

The Photo zine uses six original generated editorial photo assets in the gallery demo. Pass your own image URLs, titles and captions to the reusable component. Hold a paper corner and pull vertically or diagonally to twist the continuous double-sided mesh; the sheet returns on partial release or turns when pulled across the spine. The source includes a CSS fallback and reduced-motion navigation. The book itself is the visible control: tap either page, pull a corner, or use left/right keyboard navigation; the centered hint and spread counter replace visible arrow buttons. Screen readers retain previous/next controls.

[![Developer tools: terminal, code diff and file explorer](.github/developer-tools.webp)](https://pagesandparts.web.id/components?topic=Developer%20tools)

Sticker peel includes a clothbound notebook, six original die-cut stickers and a separate local Uploads sheet. Drag or tap to place, pull or tap to peel, and tap the X on an available custom sticker to remove it. The X disappears while the sticker is on the notebook and returns after peeling. Images stay in browser memory and the original files are never modified.

The Developer tools topic includes Terminal, Code diff and File explorer.

<details>
<summary>Preview the model switcher</summary>

[![Model switcher interface preview](.github/model-switcher.webp)](https://pagesandparts.web.id/components/model-switcher/)

[![Reasoning effort slider in the chat composer](.github/model-effort.webp)](https://pagesandparts.web.id/components/model-switcher/)

</details>

The AI Model switcher uses published OpenAI and Claude model names and a multi-provider chatbot composer with a single-column provider-grouped model list, content-width model and effort controls, and a configurable reasoning effort slider with aligned stops and thumb, local message callback and functional model-add form. The demo provider logos are separate third-party marks, not part of the MIT component code license. Model names reflect the [ChatGPT model documentation](https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt) and [Claude model documentation](https://platform.claude.com/docs/en/models/overview), checked December 2026. Reasoning controls represent local preferences; actual API availability depends on the provider/model and plan. See [OpenAI brand guidelines](https://openai.com/brand/) and [Anthropic trademark guidelines](https://www.anthropic.com/legal). Pages & Parts is independent and not affiliated with either provider. These demos do not execute real terminal commands, modify files or call AI services.

Demo prices, fictional records and balances are illustrative. Published provider model names are identified separately above. Experimental previews simulate upload, media playback, deletion and connectivity locally; no file transfer, music playback, document destruction or external connection is performed. Use the exported props and callbacks to integrate your own application.

## Use a template

[![Website and application templates in the Pages & Parts gallery](.github/templates.webp)](https://pagesandparts.web.id/templates)

| Template | For | Built with | Get it |
| --- | --- | --- | --- |
| [Grove HR](https://pagesandparts.web.id/previews/grove-hris) | Dashboard | React, Vite, TanStack Router | `npx degit yohanes66/templatevibecode/apps/grove-hris grove-hris` |
| [Tunas](https://tunas-lms.vercel.app) | Education | React, Vite, 16 components from this gallery | `npx degit yohanes66/templatevibecode/apps/tunas-lms tunas` |
| [Tricrest](https://tricrest.vercel.app) | Game | React, Vite, 12 components from this gallery | `npx degit yohanes66/templatevibecode/apps/tricrest tricrest` |
| [Scalar](https://yohanesnickscalar.vercel.app) | SaaS | TanStack Start, React 19 | `npx degit yohanes66/templatevibecode/apps/scalar-ai scalar` |
| [Mira](https://yohanesnickmiradating.vercel.app) | Mobile app | React 19, Vite, GSAP | `npx degit yohanes66/templatevibecode/apps/mira-dating mira` |
| [Norte](https://yohanesnicknorte.vercel.app) | Agency | React 19, Vite | `npx degit yohanes66/templatevibecode/apps/norte-studio norte` |
| [Maren](https://yohanesnickmarenbotanical.vercel.app) | Store | React 19, Vite | `npx degit yohanes66/templatevibecode/apps/maren-botanical maren` |
| [Sorrel](https://yohanesnicksorrel.vercel.app) | Agency | React 19, Vite | `npx degit yohanes66/templatevibecode/apps/sorrel-studio sorrel` |

The code of the templates lives in [templatevibecode](https://github.com/yohanes66/templatevibecode).

## Use Pages & Parts in a coding agent (MCP)

The remote MCP server is read-only, public, and uses Streamable HTTP. It serves the same catalogue, React/CSS source files and template metadata as the website. It does not run an AI model, require an API key, or execute installation commands.

[MCP setup guide](https://pagesandparts.web.id/mcp-guide)

[![MCP quick start with Codex and Claude Code](.github/mcp-guide.webp)](https://pagesandparts.web.id/mcp-guide)

```bash
# Codex
codex mcp add pages-and-parts --url https://pagesandparts.web.id/mcp
# Claude Code
claude mcp add --transport http pages-and-parts https://pagesandparts.web.id/mcp
```

| Tool | Purpose |
| --- | --- |
| `search_components` | Find components by query, type, or topic, with pagination. |
| `get_component` | Retrieve exact React/CSS source, install command and licence by slug. |
| `list_templates` | List or search full website and application templates. |
| `get_template` | Get a template's preview, sections, repository and setup commands. |

Try: “Find finance dashboard components from Pages & Parts, retrieve the source of the best matches, and integrate them into my project.”

Client icons in `public/client-icons/` are the original publisher images from the official [Codex](https://marketplace.visualstudio.com/items?itemName=openai.chatgpt) and [Claude Code](https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code) VS Code extension listings, used only to identify the supported clients. Those assets are not MIT-licensed Pages & Parts code, and remain the trademarks of their respective owners. Pages & Parts is not affiliated with or endorsed by either publisher.

To develop the MCP endpoint locally, run `npm run build`, then `npm run mcp:dev`. The server runs on `http://localhost:8787/mcp` and the setup guide is at `/mcp-guide`. Run `npm run mcp:smoke` after building to exercise all four tools against the Worker handler and verify the static source files without deploying. The endpoint is stateless; it uses only the static files generated by Astro.

The canonical domain is [pagesandparts.web.id](https://pagesandparts.web.id/). The original Workers endpoint (`https://pagesandparts.yohanesnico50.workers.dev/mcp`) remains enabled for existing clients; new integrations should use the custom domain. The guide and returned metadata use the canonical URL. Keep the legacy domain in `site.mcpLegacyUrls` and keep `workers_dev` enabled in Wrangler when deploying. You can use [MCP Inspector](https://github.com/modelcontextprotocol/inspector) or any Streamable HTTP MCP client to call the tools.

## Run the site

```bash
npm install
npm run dev
```

The site is built with [Astro](https://astro.build), with React only where something moves. The gallery is static; a read-only Cloudflare Worker exposes the MCP endpoint. There is no database or AI-model runtime. `npm run build` writes `registry.json` for the shadcn command, checks the types and builds everything to `dist`.

Deployment safety: Astro embeds layout CSS in each HTML page, so stale or blocked stylesheet requests cannot break a refreshed page. The Worker carries the pages itself (`pages.gen.js`, written by the build), because Cloudflare's file store can take up to 30 seconds for a page it has no nearby copy of. A new top-level page needs its path in `run_worker_first` in `wrangler.jsonc`; the smoke test tells you. HTML is revalidated; the smoke test checks that all generated pages contain their layout CSS and have no external stylesheet links. The compatibility files in `public/_astro/` are exact output from older releases, retained for open tabs. Do not hand-edit them.

| Where | What |
| --- | --- |
| `src/content.ts` | Every template and component: name, text, type, topic, background |
| `src/parts` | The components people install |
| `src/components/demos` | One file per component: how it plays itself, and its sliders. A page only loads the ones on screen |
| `src/assets/backdrops` | The patterned backgrounds |
| `public/films` | Recordings and posters of the templates |
| `src/assets/wordmark.svg` | Custom Pages & Parts lettering, shared by header and footer, vector-traced from original generated artwork |
| `src/assets/logo.svg` and `public/favicon.svg` | Script P&P monogram and matching favicon |
| `src/components/Footer.astro` | Shared footer, navigation and creator credit |
| `.github/preview.png`, `.github/templates.webp`, `.github/mcp-guide.webp`, `.github/experimental.webp` | README screenshots of the current gallery, templates, MCP guide and Experimental collection |

## Ask for something

[Send a request](https://github.com/yohanes66/pagesandparts/issues/new?template=request.yml), or give a 👍 to [one that is already there](https://github.com/yohanes66/pagesandparts/issues?q=is%3Aissue%20is%3Aopen%20label%3Arequest%20sort%3Areactions-%2B1-desc). The most requested gets built next.

## Add something

**A component:** add `name.tsx` and `name.css` to `src/parts`, a demo with the same name to `src/components/demos` and an entry to `src/content.ts`.

**A template:** add an entry to `src/content.ts`, its film to `public/films`, the section times to `src/films.json` and one picture per section to `src/assets/sections`. For application templates, set `app: true`, use screen route keys and screenshots, and provide a live demo. Grove HR, Tunas and Tricrest source live in the templatevibecode repository. After rebuilding an app, regenerate its self-contained preview with `node scripts/sync-app-preview.mjs ../templatevibecode/apps/grove-hris/dist grove-hris` or `node scripts/sync-app-preview.mjs ../templatevibecode/apps/tunas-lms/dist tunas`, respectively. Tricrest runs on Vercel and needs no copy here. Refresh its poster, tour and section screenshots to match the rebuilt app.

**Branding or gallery changes:** keep the P&P SVG monogram and favicon geometry in sync, update the favicon version when it changes, and refresh the README screenshots from a current build. Run `npm run mcp:smoke` to check the catalogue, hosted previews and global footer. For a gallery-wide WebKit regression, install Python Playwright and WebKit, then run `python scripts/check-preview-buttons.py` after the build. It checks actual text bounds across all tiles, scroll/hydration, and shared actions with normal motion at phone, tablet and desktop widths. Set `PP_TEST_WIDTH=1536` to run one viewport.

## Buy me a coffee

Everything here is free. If it saved you some time, you can [buy me a coffee on Saweria](https://saweria.co/yohanesnico).

## Licence

[MIT](LICENSE) for the code. Use it at work, in client projects and in paid products. Your site does not need to credit anyone, just keep the licence text with the code.

The photos, backdrops, game pictures and the robot are AI-generated and only here to show the layout. Replace them with your own.

The Ethereum and USDC logos belong to their owners and are only here to name the tokens. The files come from [cryptocurrency-icons](https://github.com/spothq/cryptocurrency-icons) (CC0).

## Search and sharing

The static HTML includes self-canonical titles and descriptions, Open Graph/X metadata, and JSON-LD. The [sitemap](https://pagesandparts.web.id/sitemap.xml) and [llms.txt](https://pagesandparts.web.id/llms.txt) derive from the catalog on each build. Embedded template previews and API code responses are not indexable; the gallery detail pages remain indexable. The social cover lives in `public/social/`; use a new versioned filename when changing it to avoid stale social previews.

### Touch regression checks

The preview controller keeps the demo pointer separate from real input. Drag
components release their held state if pointer capture is lost; the photo zine
also recovers interrupted contacts and a page turn that has not finished
painting. Use a real iPad for final physical-device validation.

Run the built site locally, then run `node scripts/check-pointer-recovery.cjs`
with an installed Playwright core bundle, WebKit and Chromium. Set
`AUDIT_BASE` to the local preview URL (default `http://127.0.0.1:4321`).
For environments that bundle Playwright separately, set
`PLAYWRIGHT_CORE_BUNDLE` to that bundle and optionally `AUDIT_CHROMIUM` to
a Chromium executable. The script uses browser-level touch events in both
engines at an iPad-size viewport; WebKit's raw touch protocol is only exposed
through Playwright's in-process implementation. It also deliberately injects a
missing terminal pointer event to verify recovery.

The playground also normalizes completed primary touch taps when an engine
fails to deliver its compatibility click, and recovers missing pointer
events from the raw touch stream. Dragging, scrolling and cancellation
do not become button activations. Hand of Cards separates touch dragging
from desktop hover so a released card does not keep its neighbors displaced.

Run `node scripts/check-repeat-taps.cjs` with the same environment variables
to verify repeated touch, keyboard and mouse activation after cancellation,
radio/checkbox controls, model selection, playground controls, and card drops
at tablet and phone dimensions in both engines. Append `?touchdebug=1` to a
component page to see a short, local-only input trace for physical-device
troubleshooting; the trace is not collected or uploaded.

For catalogue-wide mobile interaction smoke coverage, run the built site and
execute the two commands below with the same Playwright environment. Each
catalogue entry has a dedicated action sequence, including repeated inputs
after a native touch cancellation; intentionally autonomous loaders validate
motion and shared controls instead. The smoke gate stops the self-playing
cursor before the sequence for deterministic state comparisons. Set
`AUDIT_STABILIZE=0` to exercise takeover during autoplay, `AUDIT_SLUGS` for
comma-separated component slugs, and `AUDIT_SCREENSHOTS` to save failed
cases. JSON lines contain the component, tested actions, native-event
observations, state changes and failures; a failing case exits nonzero.

```sh
node scripts/check-all-interactions.cjs webkit 1194
node scripts/check-all-interactions.cjs chromium 393
```

These checks use WebKit and Chromium at representative tablet/phone
viewports, not actual iPadOS or Android browser installations. They complement
rather than replace the more specific `check-repeat-taps.cjs` and
`check-pointer-recovery.cjs` suites.
