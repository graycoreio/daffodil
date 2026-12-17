# Docs config

A docs config lists the sections of your docs, and the options of the whole site. This guide explains every option, with an example of each. To learn what sections and builders are, start with the [architecture guide](/libs/docs-compiler/guides/architecture.md).

Create a config with `defineDocsConfig`, in a file such as `docs.config.ts`:

```ts
import { defineDocsConfig } from '@daffodil/docs-compiler';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  sections: [
    {
      builder: '@daffodil/docs-compiler/markdown',
      source: 'docs/guides',
      path: '/docs/guides',
    },
  ],
});
```

Only `outDir` and `sections` are required:

| Option                      | Description                                         | Default                     |
| --------------------------- | --------------------------------------------------- | --------------------------- |
| [`outDir`](#outdir)         | Where the docs are written                          | Required                    |
| [`sections`](#sections)     | The parts of the docs                               | Required                    |
| [`root`](#root)             | The folder that other paths are relative to         | The folder of the workspace |
| [`deadLinks`](#deadlinks)   | What to do with a link that leads nowhere           | `warn`                      |
| [`linkBases`](#linkbases)   | Where links in files from another site lead         | None                        |
| [`appPages`](#apppages)     | Pages to list in the navigation that have no doc    | None                        |
| [`routesFile`](#routesfile) | The file that lists the URL path of every page      | `docs/renderableRoutes.txt` |
| [`openGraph`](#opengraph)   | The images of pages that are shared on social sites | No images                   |

## Site options

### `outDir`

The folder that the docs are written to, relative to `root`:

```ts
outDir: 'dist/docs-assets',
```

With this option, the page `/docs/guides/intro` is written to `dist/docs-assets/docs/guides/intro.json`.

### `sections`

The parts of the docs, each with a builder that writes it:

```ts
sections: [
  { builder: '@daffodil/docs-compiler/markdown', source: 'docs/guides', path: '/docs/guides' },
  { builder: '@daffodil/docs-compiler/packages', source: 'libs/*', path: '/docs/packages' },
],
```

For the keys of a section, refer to [Section keys](#section-keys). For what each builder does, refer to [Built-in builders](#built-in-builders). The order rarely matters. Refer to [The order of sections](/libs/docs-compiler/guides/architecture.md#the-order-of-sections).

### `root`

The folder that all other paths are relative to. It is relative to the config file itself. Defaults to the nearest folder above the config with `nx.json` or `.git`.

For a config in `apps/site/docs.config.ts`, this sets the root to the folder that holds `apps`:

```ts
root: '../..',
```

### `deadLinks`

What to do with a link that doesn't resolve to a doc:

- `error` fails the build with a list of every dead link.
- `warn` adds the list to the build's warnings. This is the default.
- `ignore` leaves dead links alone.

```ts
deadLinks: 'error',
```

For how links resolve, refer to [Links](/libs/docs-compiler/README.md#links).

### `linkBases`

Some sources have root-relative links that point at another site, like the descriptions of types generated from another site's schema. This option says which site. Each base has a `files` glob, relative to `root`, and a `url`. A root-relative link that no doc resolves, in a file that the glob matches, links to the `url` followed by the link, and isn't a dead link. The first base whose glob matches is used.

```ts
export default defineDocsConfig({
  outDir: 'dist/docs',
  linkBases: [{ files: 'libs/driver/shopify/src/codegen/generated-shopify-types.ts', url: 'https://shopify.dev' }],
  sections: [],
});
```

With this config, a link to `/docs/api/storefront` in the JSDoc of that file links to `https://shopify.dev/docs/api/storefront`. The file of an API doc is the TypeScript file that declares it.

### `appPages`

A site can render some pages itself, such as the landing page of a component library, and still list them in the navigation index of a section. `appPages` lists them by the path of the section whose navigation index they go in. A section with that path must have a navigation index, or the build fails.

```ts
export default defineDocsConfig({
  outDir: 'dist/docs',
  appPages: {
    '/docs/design': [{ id: 'overview', title: 'Overview', path: '/docs/design' }],
  },
  sections: [],
});
```

| Key     | Description                                                                       |
| ------- | --------------------------------------------------------------------------------- |
| `id`    | The id of the page in the navigation index, which `index.json` files order it by. |
| `title` | The title of the page in the navigation index.                                    |
| `path`  | The URL path of the page. Links to it resolve, like links to a page.              |

### `routesFile`

The file that the URL path of every page is written to, one per line. It is relative to `outDir`. A site can use it to know which pages to prerender:

```ts
routesFile: 'routes.txt',
```

The config that `daffDocsLoadConfig` returns has the path in `routesFile`, so a tool can find the file. `DAFF_DOCS_ROUTES_FILE` holds the default.

### `openGraph`

With this option, `daff-docs-compiler build` also makes a preview image for each page, which sites such as Slack show when someone shares a link to it. API docs share one default image.

The images are 1200 by 630 pixel WebP files in `og` in `outDir`:

| Page                   | Image                         |
| ---------------------- | ----------------------------- |
| `/docs/guides/install` | `og/docs/guides/install.webp` |
| `/handbook/intro`      | `og/handbook/intro.webp`      |
| An API doc             | `og/default.webp`             |

Each page has the path of its own image in `og`:

```json
{
  "title": "Install",
  "path": "/docs/guides/install",
  "og": { "image": "og/docs/guides/install.webp" }
}
```

Use it in the `og:image` meta tag of your site. A page that uses the default image has no `og`:

```ts
import { DAFF_DOCS_OG_IMAGE_DEFAULT_PATH } from '@daffodil/docs-compiler/contract';

const image = doc.og?.image ?? DAFF_DOCS_OG_IMAGE_DEFAULT_PATH;
```

If you set the `kind` option of a section, its pages only get their own images if it is `GUIDE`, `PACKAGE`, or `COMPONENT`.

> [!WARNING]
> Each build replaces the `og` folder. Don't give a section the path `/og`.

```ts
export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  openGraph: {
    title: 'Acme',
    description: 'The docs of the Acme packages',
    logo: 'assets/logo.svg',
    fonts: [{ name: 'Inter', file: 'node_modules/@fontsource/inter/files/inter-latin-700-normal.woff', weight: 700 }],
    card: './docs/og-card',
  },
  sections: [],
});
```

| Option        | Description                                                                                                                  |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `title`       | Required. The title of the default image, such as the name of the site.                                                      |
| `description` | The line above the title of the default image. Defaults to none.                                                             |
| `fonts`       | Required. The fonts of the images: `name`, `file` relative to `root`, `weight` (default 400) and `style` (default `normal`). |
| `logo`        | An SVG file, relative to `root`, that the card shows. Defaults to none.                                                      |
| `card`        | The card template. A name that starts with `.` is resolved from the config file, like a builder. Defaults to a plain card.   |

The images are laid out by [satori](https://github.com/vercel/satori), which reads TTF, OTF, and WOFF fonts, but not WOFF2 or variable fonts. A card that sets no `fontFamily` uses the first font.

The image of a page shows its title. The line above the title, its context, shows where the page lives, because titles like "Drivers" repeat across packages. For a page of a package, it is the package's name, such as `@acme/cart`. For any other page, it is the folders of its path, such as "Guides / Essentials".

A card template is a module that default-exports a function. It gets the card text, `{ title, context: { text, isPackage } }`, and the assets, `{ logo, fonts, width, height }`, where `logo` is a data URI and `fonts` are the family names. It returns the element tree that satori lays out, with the shape of a React element:

```ts
import type { DaffOgImageTemplate } from '@daffodil/docs-compiler';

const card: DaffOgImageTemplate = (card, assets) => ({
  type: 'div',
  props: {
    style: { width: assets.width, height: assets.height, display: 'flex', alignItems: 'center', fontFamily: assets.fonts[0] },
    children: card.title,
  },
});

export default card;
```

The default card shows the logo, the context, and the title in dark text on white.

`daffDocsRenderOgImages(options, root, outDir, routesFile)` renders the images of a build that is already written.

## Section keys

Every section has these keys. A builder can add options of its own.

| Key                   | Description                                     |
| --------------------- | ----------------------------------------------- |
| [`builder`](#builder) | The module that builds the section              |
| [`source`](#source)   | Where the docs are read from                    |
| [`path`](#path)       | The URL path of the section                     |
| [`title`](#title)     | Optional. The label of the section's breadcrumb |

### `builder`

The module that builds the section:

```ts
sections: [
  // a built-in builder
  { builder: '@daffodil/docs-compiler/markdown', source: 'docs/guides', path: '/docs/guides' },
  // a builder of your own, relative to the config file
  { builder: './docs/package-list', source: 'libs/*', path: '/docs/package-list.json' },
  // a builder from a package, resolved from the folder of the config file
  { builder: '@acme/docs-builder', source: 'docs/recipes', path: '/docs/recipes' },
],
```

To write your own, refer to [Write a builder](/libs/docs-compiler/guides/write-a-builder.md).

### `source`

Where the docs are read from, relative to `root`. The `markdown` and `angular-components` builders take one folder:

```ts
source: 'docs/guides',
```

The `packages` builder and the API builders take a glob, or a list of globs. A glob that starts with `!` leaves out what it matches:

```ts
source: ['libs/*', 'tools/*', '!libs/design'],
```

### `path`

The URL path of the section. Its files are written to the same path in `outDir`, so this section is written to `docs/guides`:

```ts
path: '/docs/guides',
```

Sections can share a path. The guides of a component library and its component pages are two sections at the same path:

```ts
sections: [
  { builder: '@daffodil/docs-compiler/markdown', source: 'libs/design/guides', path: '/docs/design' },
  { builder: '@daffodil/docs-compiler/angular-components', source: 'libs/design', path: '/docs/design' },
],
```

They get one navigation index, which lists the pages of both. To order it, refer to [Navigation order](/libs/docs-compiler/guides/builders/angular-components.md#navigation-order).

### `title`

The label of the section's breadcrumb. Defaults to the last segment of `path`, capitalized, so `/docs/guides` is `Guides`. Set it when that isn't the label you want:

```ts
sections: [
  { builder: '@daffodil/docs-compiler/typescript-api', source: 'libs/*', path: '/docs/api', title: 'API' },
],
```

A page of a built-in builder gets a breadcrumb for each folder of its section's path, and then for each [group](/libs/docs-compiler/guides/builders/angular-components.md#groups) that holds the page. The breadcrumbs of a page in the section above start with `Docs` and `API`.

## Built-in builders

Each builder has a guide with an example, its options, and what it writes:

| Builder                                                                                                   | Builds                                                    |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| [`@daffodil/docs-compiler/markdown`](/libs/docs-compiler/guides/builders/markdown.md)                     | A folder of markdown pages                                |
| [`@daffodil/docs-compiler/packages`](/libs/docs-compiler/guides/builders/packages.md)                     | The READMEs and guides of packages                        |
| [`@daffodil/docs-compiler/typescript-api`](/libs/docs-compiler/guides/builders/typescript-api.md)         | API docs of TypeScript packages                           |
| [`@daffodil/docs-compiler/angular-api`](/libs/docs-compiler/guides/builders/angular-api.md)               | API docs of Angular packages                              |
| [`@daffodil/docs-compiler/daffodil-api`](/libs/docs-compiler/guides/builders/daffodil-api.md)             | API docs of packages in the Daffodil ecosystem            |
| [`@daffodil/docs-compiler/angular-components`](/libs/docs-compiler/guides/builders/angular-components.md) | An Angular component library, with one page per component |

For anything else, [write a builder](/libs/docs-compiler/guides/write-a-builder.md).

A section of a built-in builder that finds no docs in its `source` fails the build, so that a wrong folder doesn't go unnoticed.

## What the compiler adds

The compiler writes what spans the sections, so no section has to:

- `index.json` in the folder of each section path that has a navigation index.
- The search index, one file per page, with the same layout as the pages, in a `search-index` folder in the first folder of the page's path. The entry of `/docs/guides/intro` is `docs/search-index/guides/intro.json`.
- The [routes file](#routesfile).

A link to the `path` of a section, or to a folder that a section lists in its navigation, like a [group](/libs/docs-compiler/guides/builders/angular-components.md#groups), isn't a dead link. The site serves an index there, so the link is kept as written.

## Type the docs in your site

`DaffDocsOf` is the type of every file that your config writes. It comes from the builders of your sections. Import the type of your config in your site:

```ts
import type { DaffDocsOf } from '@daffodil/docs-compiler';

import type config from '../docs.config';

type Doc = DaffDocsOf<typeof config>;
```

For the config at the top of this guide, `Doc` is `DaffArticleDoc | DaffDocsNavIndex`: the pages of the markdown section, and its navigation index. Add a `@daffodil/docs-compiler/typescript-api` section and `Doc` also has its API docs. Remove it and they are gone, so your site can't check for a doc that it never gets.

Each built-in builder writes these types:

| Builder                                             | Types                                                                                        |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `markdown` and `packages`                           | `DaffArticleDoc`, `DaffDocsNavIndex`                                                         |
| `typescript-api`, `angular-api`, and `daffodil-api` | `DaffApiDoc`, `DaffApiPackageDoc`, `DaffDocsNavIndex<DaffApiNavDoc \| DaffApiNavPackageDoc>` |
| `angular-components`                                | `DaffPackageGuideDoc`, `DaffDocsNavIndex<DaffDesignGuideNavDoc>`                             |

A builder of your own adds the type that it declares. Refer to [Type what your builder writes](/libs/docs-compiler/guides/write-a-builder.md#type-what-your-builder-writes).

Create the config with `defineDocsConfig`. It keeps the builder of each section in the type of the config. Without it, TypeScript forgets which builder each section has, and `Doc` doesn't match your config.

A section that names its builder by a module, such as `./docs/changelog`, adds nothing to `Doc`, because TypeScript can't see what the module writes. Import the builder and give it to the section instead:

```ts
import { defineDocsConfig } from '@daffodil/docs-compiler';

import changelog from './docs/changelog';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  sections: [{ builder: changelog, source: 'CHANGELOG.md', path: '/changelog' }],
});
```

> [!NOTE]
> `import type` adds no code to your site. TypeScript still checks the config file, and the files it imports, with the `tsconfig` of your site. If they import Node.js modules, your site's `tsconfig` needs the Node.js types.

## Load a config

`daffDocsLoadConfig` loads a config file and returns the config that the compiler runs. The `daff-docs-compiler` command uses it, and so can your own scripts:

```ts
import { daffDocsCreateCompiler, daffDocsLoadConfig } from '@daffodil/docs-compiler';

const config = await daffDocsLoadConfig('docs.config.ts', __dirname);
await daffDocsCreateCompiler(config).build();
```
