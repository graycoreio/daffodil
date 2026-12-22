## Daff.io

### Getting Started

1. Create a `.env` in your working directory with the absolute path to your daffodil project root set to `DAFF_ROOT`. For example:

```bash
echo "DAFF_ROOT=/workspace/daffodil" >> .env
```

2. Build the daffio app:

```bash
npx nx run @daffodil/daffio:build
```

3. Serve app:

```bash
npx nx serve @daffodil/daffio
```

If you're using a dev container, you'll need to run:

```bash
npx nx serve @daffodil/daffio --host 0.0.0.0
```

4. Navigate to `localhost:4200` in your browser of choice

### Project Overview

Daff.io is the web application that explains the features of `@daffodil` and house the documentation of `@daffodil`.

### Contributing to daff.io

`serve` runs the `@daffodil/docs:dev-server` builder. It compiles the docs, watches their sources, and serves the app, all in one process. When you edit a guide, a README, an example, or a documented TypeScript file, the docs are compiled again and the page reloads. A docs build that fails prints its error in the same output, and the app keeps being served.

### Docs

The docs that daff.io renders are built by `@daffodil/docs-compiler` from the config in `docs.config.ts`. `docs/` holds what only daff.io needs: `driver-support`, the builder of the driver support matrix, `og-card.ts`, the card of the Open Graph images, and `paths.ts`, the URL layout of daff.io's docs, such as `DAFFIO_DOCS_PATH`, which the app imports too.

A link that doesn't resolve to a doc is listed as a warning by `docs`. The root-relative links in the generated Shopify types, `libs/driver/shopify/types/src/codegen/generated-shopify-types.ts`, are copied from Shopify's schema, so the config's `linkBases` points them at `https://shopify.dev`.

The images of a guide are next to the guide in `docs/guides`. The `assets` of the `build-app` target copy them to `/assets/docs-images/guides`, and the config's `imageBases` says so. A guide shows an image by the path of its file, such as `/docs/guides/deployment/hosting/digitalocean/create-menu.webp`.

```bash
# compile the docs and render the Open Graph images to dist/docs-assets
npx nx run @daffodil/daffio:docs
# the same, without the images
npx nx run @daffodil/daffio:docs --skip-og-images
# compile the docs again when a source file changes
npx nx run @daffodil/daffio:docs:watch
# type-check and test the code in docs/
npx nx run @daffodil/daffio:test-docs
```

`docs` runs the `@daffodil/docs:compile` builder, and its `watch` configuration compiles in watch mode. The `test:daffio` target of `@daffodil/docs-compiler` builds these docs and checks every file against the contract.

`build` doesn't depend on `docs`. Its `build-app` target runs the `@daffodil/docs:application` builder, which compiles the docs into `dist/docs-assets` and then builds the app with them as assets, leaving out the search index. The search index is uploaded to Algolia from the output of `docs`. The app's server routes read `dist/docs-assets/docs/renderableRoutes.txt` to list the docs pages to prerender. The sitemap is generated from the routes that the build prerendered. The [`@daffodil/docs` README](../../libs/docs/README.md) describes the builders, and the [compiler README](../../libs/docs-compiler/README.md) describes the config, the section builders, and the `daff-docs-compiler` command.
