# Pages & Parts

A gallery of landing page templates and interface components. Try them, copy them, use them.

## Use a component

```bash
npx shadcn@latest add yohanes66/pagesandparts/swap-card
```

Every component is one React file and one plain CSS file in [`src/parts`](src/parts). React is the only dependency.

## Run the site

```bash
npm install
npm run dev
```

`npm run build` writes `registry.json`, checks the types and builds the site to `dist`.

## Add something

- **Component:** put `name.tsx` and `name.css` in `src/parts`, add its demo to `src/components/demos.tsx` and its text to `src/content.ts`.
- **Template:** add it to `src/content.ts`. The templates live in [templatevibecode](https://github.com/yohanes66/templatevibecode). Its film goes in `public/films`, with the section times in `src/films.json`.

## Licence

MIT. The Ethereum and USDC logos belong to their owners and are only used to name the tokens. The files come from [cryptocurrency-icons](https://github.com/spothq/cryptocurrency-icons) (CC0).
