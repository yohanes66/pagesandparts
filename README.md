# Pages & Parts

A gallery of landing page templates and animated interface components. Try them in the browser, tune them with sliders, copy the code.

![The gallery feed](.github/preview.png)

- **33 components.** Each one is a React file and a plain CSS file. No Tailwind, no animation library, no other dependencies.
- **5 templates.** Complete landing pages you can preview section by section and download with one command.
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
| Charts & numbers | [Candle chart](src/parts/candle-chart.tsx), [Allocation ring](src/parts/allocation-ring.tsx), [Growth planner](src/parts/growth-planner.tsx), [Order book](src/parts/order-book.tsx), [Rolling number](src/parts/rolling-number.tsx), [Source trace](src/parts/source-trace.tsx), [Spark line](src/parts/spark-line.tsx), [Live ranking](src/parts/ranking.tsx) |
| Inputs | [Swap card](src/parts/swap-card.tsx), [Price alert](src/parts/price-alert.tsx), [Amount keypad](src/parts/amount-keypad.tsx), [PIN input](src/parts/pin-input.tsx), [Theme switch](src/parts/theme-switch.tsx), [Elastic slider](src/parts/elastic-slider.tsx) |
| Cards | [Swipe deck](src/parts/swipe-deck.tsx), [Card carousel](src/parts/card-carousel.tsx), [Tilt card](src/parts/tilt-card.tsx), [Card freeze](src/parts/card-freeze.tsx) |
| Buttons | [Slide to send](src/parts/slide-to-send.tsx), [Hold to confirm](src/parts/hold-button.tsx), [Like button](src/parts/like-button.tsx), [Copy button](src/parts/copy-button.tsx) |
| Lists | [Receipt list](src/parts/receipt-list.tsx), [Reorder list](src/parts/reorder-list.tsx), [Accordion](src/parts/accordion.tsx) |
| Navigation | [Dock](src/parts/dock.tsx), [Elastic tabs](src/parts/elastic-tabs.tsx) |
| Media | [Before and after](src/parts/before-after.tsx), [Expanding gallery](src/parts/expand-gallery.tsx) |
| Feedback | [Toast stack](src/parts/toast-stack.tsx), [Status pill](src/parts/status-pill.tsx) |
| Text | [Streaming text](src/parts/stream-text.tsx), [Scramble text](src/parts/scramble-text.tsx) |

Prices, names and balances in the demos are made up.

## Use a template

| Template | For | Built with | Get it |
| --- | --- | --- | --- |
| [Scalar](https://yohanesnickscalar.vercel.app) | SaaS | TanStack Start, React 19 | `npx degit yohanes66/templatevibecode/apps/scalar-ai scalar` |
| [Mira](https://yohanesnickmiradating.vercel.app) | Mobile app | React 19, Vite, GSAP | `npx degit yohanes66/templatevibecode/apps/mira-dating mira` |
| [Norte](https://yohanesnicknorte.vercel.app) | Agency | React 19, Vite | `npx degit yohanes66/templatevibecode/apps/norte-studio norte` |
| [Maren](https://yohanesnickmarenbotanical.vercel.app) | Store | React 19, Vite | `npx degit yohanes66/templatevibecode/apps/maren-botanical maren` |
| [Sorrel](https://yohanesnicksorrel.vercel.app) | Agency | React 19, Vite | `npx degit yohanes66/templatevibecode/apps/sorrel-studio sorrel` |

The code of the templates lives in [templatevibecode](https://github.com/yohanes66/templatevibecode).

## Run the site

```bash
npm install
npm run dev
```

The site is built with [Astro](https://astro.build), with React only where something moves. There is no database and no backend. `npm run build` writes `registry.json` for the shadcn command, checks the types and builds everything to `dist`.

| Where | What |
| --- | --- |
| `src/content.ts` | Every template and component: name, text, type, topic, background |
| `src/parts` | The components people install |
| `src/components/demos.tsx` | How each component plays itself, and its sliders |
| `src/assets/backdrops` | The patterned backgrounds |
| `public/films` | Recordings of the templates scrolling |

## Ask for something

[Send a request](https://github.com/yohanes66/pagesandparts/issues/new?template=request.yml), or give a 👍 to [one that is already there](https://github.com/yohanes66/pagesandparts/issues?q=is%3Aissue%20is%3Aopen%20label%3Arequest%20sort%3Areactions-%2B1-desc). The most requested gets built next.

## Add something

**A component:** add `name.tsx` and `name.css` to `src/parts`, a demo to `src/components/demos.tsx` and an entry to `src/content.ts`.

**A template:** add an entry to `src/content.ts`, its film to `public/films`, the section times to `src/films.json` and one picture per section to `src/assets/sections`.

## Licence

[MIT](LICENSE) for the code. Use it at work, in client projects and in paid products. Your site does not need to credit anyone, just keep the licence text with the code.

The photos are AI-generated and only here to show the layout. Replace them with your own.

The Ethereum and USDC logos belong to their owners and are only here to name the tokens. The files come from [cryptocurrency-icons](https://github.com/spothq/cryptocurrency-icons) (CC0).
