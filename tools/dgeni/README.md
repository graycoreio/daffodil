# Daffodil Documentation Tooling via Dgeni

Documentation for the `@daffodil` project is generated via [dgeni](https://github.com/angular/dgeni). Generally speaking, documentation for a particular package is stored alongside that package. We utilize `dgeni` to hoist and transform that documentation into a `docs` package that is published along with the `@daffodil/daffio` app.

## Generating documentation

```bash
npx nx run @daffodil/tools-dgeni:build
```

## Autogenerating documentation while doing dev work

```bash
npx nx run @daffodil/tools-dgeni:watch
```

## Open Graph images

Generating the documentation also renders a 1200 by 630 pixel image for every guide, package, and component page, plus a default image for every other page. The images are written to `dist/docs-assets/og`, in the same folder structure as the generated docs.

Each image shows the page's title. The line above the title shows where the page lives, such as `@daffodil/cart` or "Guides / Essentials", because titles like "Drivers" repeat across packages.

The `watch` target skips the images, so that it stays fast.

The card's layout and colors are in `src/og/card.ts`. The rules for the text are in `src/og/card-text.ts`.
