---
description: Every option of a Daffodil docs compiler config, from site options and trees to source functions and typing the docs in your site.
---

# Docs config

A docs config lists the trees of your docs, and the options of the whole site.

A tree is the model of the docs served underneath one URL path. A tree will also generate, alongside the docs which fulfill that tree, a file which contains the necessary information to navigate that tree. The docs compiler reads your trees, and generates the associated files. This guide explains every option, with an example of each. To learn how trees, sources, and builders work together, start with the [architecture guide](/libs/docs-compiler/guides/architecture.md).

Create a config with `defineDocsConfig`, in a file such as `docs.config.ts`:

```ts
import {
  daffDocsMarkdown,
  daffDocsTree,
  defineDocsConfig,
} from '@daffodil/docs-compiler';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  trees: [
    daffDocsTree({
      path: '/docs/guides',
      sources: [daffDocsMarkdown({ source: 'docs/guides' })],
    }),
  ],
});
```

Only `outDir` and `trees` are required:

| Option                      | Description                                         | Default                     |
| --------------------------- | --------------------------------------------------- | --------------------------- |
| [`outDir`](#outdir)         | Where the docs are written                          | Required                    |
| [`trees`](#trees)           | The parts of the docs, each with its own navigation | Required                    |
| [`outputs`](#outputs)       | Files that are not pages, such as JSON data         | None                        |
| [`root`](#root)             | The folder that other paths are relative to         | The folder of the workspace |
| [`deadLinks`](#deadlinks)   | What to do with a link that leads nowhere           | `warn`                      |
| [`linkBases`](#linkbases)   | Where links in files from another site lead         | None                        |
| [`imageBases`](#imagebases) | The folders of images that the site serves          | None                        |
| [`routesFile`](#routesfile) | The file that lists the URL path of every page      | `docs/renderableRoutes.txt` |
| [`openGraph`](#opengraph)   | The images of pages that are shared on social sites | No images                   |

## Site options

### `outDir`

The folder that the docs are written to, relative to `root`:

<!-- eslint-skip -->

```ts
outDir: 'dist/docs-assets',
```

With this option, the page `/docs/guides/intro` is written to `dist/docs-assets/docs/guides/intro.json`.

### `trees`

The parts of the docs. Create each one with `daffDocsTree`:

<!-- eslint-skip -->

```ts
trees: [
  daffDocsTree({ path: '/docs/guides', sources: [daffDocsMarkdown({ source: 'docs/guides' })] }),
  daffDocsTree({ path: '/docs/packages', sources: [daffDocsPackages({ source: 'libs/*' })] }),
],
```

No two trees can have the same path. To put the docs of more than one source in one navigation, list them all in the `sources` of one tree. For the keys of a tree, refer to [Tree keys](#tree-keys). The order of the trees rarely matters. Refer to [The order of sources](/libs/docs-compiler/guides/architecture.md#the-order-of-sources).

### `outputs`

Sources whose builders write files that are not pages, such as a JSON file that your site reads. An output has no navigation. Create each one with `daffDocsOutput`, the path that its builder writes to, and a source:

<!-- eslint-skip -->

```ts
import driverSupport from './docs/driver-support';

outputs: [
  daffDocsOutput('/docs/driver-support.json', daffDocsSource(driverSupport, { source: 'libs/*' })),
],
```

The path of an output can't be the path of a tree or another output. A builder that adds a navigation index fails the build as an output. Put its source in a tree instead.

### `root`

The folder that all other paths are relative to. It is relative to the config file itself. Defaults to the nearest folder above the config with `nx.json` or `.git`.

For a config in `apps/site/docs.config.ts`, this sets the root to the folder that holds `apps`:

<!-- eslint-skip -->

```ts
root: '../..',
```

### `deadLinks`

What to do with a link that doesn't resolve to a doc:

- `error` fails the build with a list of every dead link.
- `warn` adds the list to the build's warnings. This is the default.
- `ignore` leaves dead links alone.

<!-- eslint-skip -->

```ts
deadLinks: 'error',
```

For how links resolve, refer to [Links](/libs/docs-compiler/README.md#links).

### `linkBases`

Some sources have root-relative links that point at another site, like the descriptions of types generated from another site's schema. This option says which site. Each base has a `files` glob, relative to `root`, and a `url`. A root-relative link that no doc resolves, in a file that the glob matches, links to the `url` followed by the link, and isn't a dead link. The first base whose glob matches is used.

```ts
export default defineDocsConfig({
  outDir: 'dist/docs',
  linkBases: [{ files: 'libs/platform-types-shopify/src/generated-shopify-types.ts', url: 'https://shopify.dev' }],
  trees: [],
});
```

With this config, a link to `/docs/api/storefront` in the JSDoc of that file links to `https://shopify.dev/docs/api/storefront`. The file of an API doc is the TypeScript file that declares it.

### `imageBases`

The folders of the WebP images that your docs show, and the URL that your site serves each folder at. Each base has a `folder`, relative to `root`, and a `url`:

```ts
export default defineDocsConfig({
  outDir: 'dist/docs',
  imageBases: [{ folder: 'src/assets/docs', url: '/assets/docs' }],
  trees: [],
});
```

With this config, write an image in markdown as the path of its file, relative to `root` and with a leading slash:

```markdown
![The Create menu](/src/assets/docs/deploy/menu.webp)
```

The image is served from `/assets/docs/deploy/menu.webp`. The compiler doesn't copy the images, so your site must serve the folder at that URL. Only WebP images are supported: the build fails for a path into a folder to any other kind of file. For how images are written, refer to [Images](/libs/docs-compiler/README.md#images).

### `routesFile`

The file that the URL path of every page is written to, one per line. It is relative to `outDir`. A site can use it to know which pages to prerender:

<!-- eslint-skip -->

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

A build only renders the images whose text, card, fonts, or logo changed, and deletes the images of pages that are gone. It keeps track of the images in `.docs-compiler-og.json` in `outDir`. Without that file, the build empties `og` and renders every image. The images are rendered on all CPUs, unless the compiler runs in an Angular builder, which renders 4 at a time.

> [!WARNING]
> The compiler deletes files in `og`. Don't give a tree the path `/og`.

```ts
import acmeCard from './docs/og-card';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  openGraph: {
    title: 'Acme',
    description: 'The docs of the Acme packages',
    logo: 'assets/logo.svg',
    fonts: [{ name: 'Inter', file: 'node_modules/@fontsource/inter/files/inter-latin-700-normal.woff', weight: 700 }],
    card: acmeCard,
  },
  trees: [],
});
```

| Option        | Description                                                                                                                  |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `title`       | Required. The title of the default image, such as the name of the site.                                                      |
| `description` | The line above the title of the default image. Defaults to none.                                                             |
| `fonts`       | Required. The fonts of the images: `name`, `file` relative to `root`, `weight` (default 400) and `style` (default `normal`). |
| `logo`        | An SVG file, relative to `root`, that the card shows. Defaults to none.                                                      |
| `card`        | The card template. Defaults to a plain card.                                                                                 |

The images are laid out by [satori](https://github.com/vercel/satori), which reads TTF, OTF, and WOFF fonts, but not WOFF2 or variable fonts. A card that sets no `fontFamily` uses the first font.

The image of a page shows its title. The line above the title, its context, shows where the page lives, because titles like "Drivers" repeat across packages. For a page of a package, it is the package's name, such as `@acme/cart`. For any other page, it is the folders of its path, such as "Guides / Essentials".

A card template is a function. It gets the card text, `{ title, context: { text, isPackage } }`, and the assets, `{ logo, fonts, width, height }`, where `logo` is a data URI and `fonts` are the family names. It returns the element tree that satori lays out, with the shape of a React element:

```ts
import type { DaffOgImageTemplate } from '@daffodil/docs-compiler';

const card: DaffOgImageTemplate = (text, assets) => ({
  type: 'div',
  props: {
    style: { width: assets.width, height: assets.height, display: 'flex', alignItems: 'center', fontFamily: assets.fonts[0] },
    children: text.title,
  },
});

export default card;
```

The default card shows the logo, the context, and the title in dark text on white.

`daffDocsRenderOgImages(options, root, outDir, routesFile)` renders the images of a build that is already written.

## Tree keys

| Key                   | Description                                                 |
| --------------------- | ----------------------------------------------------------- |
| [`path`](#path)       | The URL path of the tree                                    |
| [`sources`](#sources) | What fills the tree                                         |
| [`title`](#title)     | Optional. The label of the tree's breadcrumb                |
| [`pages`](#pages)     | Optional. Pages of your site that the tree's navigation has |

### `path`

The URL path of the tree. Its files are written to the same path in `outDir`, so this tree is written to `docs/guides`:

<!-- eslint-skip -->

```ts
path: '/docs/guides',
```

### `sources`

These are the files that fill out the tree. Each source has a builder that reads files. The docs of all of the sources combine together to form the tree's navigation output. For example, the guides of a component library and its component pages are two sources of one tree:

```ts
daffDocsTree({
  path: '/docs/design',
  sources: [
    daffDocsMarkdown({ source: 'libs/design/guides' }),
    daffDocsAngularComponents({ source: 'libs/design' }),
  ],
});
```

The resulting tree output gets one navigation index, which lists the pages of both. To order it, refer to [Navigation order](/libs/docs-compiler/guides/builders/angular-components.md#navigation-order). For how to create a source, refer to [Source functions](#source-functions).

### `title`

The label of the tree's breadcrumb. Defaults to the last segment of `path`, capitalized, so `/docs/guides` is `Guides`. Set it when that isn't the label you want:

```ts
daffDocsTree({
  path: '/docs/api',
  title: 'API',
  sources: [daffDocsTypeScriptApi({ source: 'libs/*' })],
});
```

A page of a built-in builder gets a breadcrumb for each folder of its tree's path, and then for each [group](/libs/docs-compiler/guides/builders/angular-components.md#groups) that holds the page. The breadcrumbs of a page in the tree above start with `Docs` and `API`.

### `pages`

A site can render some pages itself, such as the landing page of a component library, and still list them in the navigation of a tree. `pages` lists them. At least one source of the tree must have a navigation index, or the build fails.

```ts
daffDocsTree({
  path: '/docs/design',
  pages: [{ id: 'overview', title: 'Overview', path: '/docs/design' }],
  sources: [daffDocsMarkdown({ source: 'libs/design/guides' })],
});
```

| Key     | Description                                                                       |
| ------- | --------------------------------------------------------------------------------- |
| `id`    | The id of the page in the navigation index, which `index.json` files order it by. |
| `title` | The title of the page in the navigation index.                                    |
| `path`  | The URL path of the page. Links to it resolve, like links to a page.              |

## Source functions

Create a source with the function of its builder. The function checks the builder's options, and your editor shows their docs:

| Function                    | Builder                                                                                                   | Builds                                                    |
| --------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `daffDocsMarkdown`          | [`@daffodil/docs-compiler/markdown`](/libs/docs-compiler/guides/builders/markdown.md)                     | A folder of markdown pages                                |
| `daffDocsPackages`          | [`@daffodil/docs-compiler/packages`](/libs/docs-compiler/guides/builders/packages.md)                     | The READMEs and guides of packages                        |
| `daffDocsTypeScriptApi`     | [`@daffodil/docs-compiler/typescript-api`](/libs/docs-compiler/guides/builders/typescript-api.md)         | API docs of TypeScript packages                           |
| `daffDocsAngularApi`        | [`@daffodil/docs-compiler/angular-api`](/libs/docs-compiler/guides/builders/angular-api.md)               | API docs of Angular packages                              |
| `daffDocsDaffodilApi`       | [`@daffodil/docs-compiler/daffodil-api`](/libs/docs-compiler/guides/builders/daffodil-api.md)             | API docs of packages in the Daffodil ecosystem            |
| `daffDocsAngularComponents` | [`@daffodil/docs-compiler/angular-components`](/libs/docs-compiler/guides/builders/angular-components.md) | An Angular component library, with one page per component |
| `daffDocsColorPalettes`     | [`@daffodil/docs-compiler/color-palettes`](/libs/docs-compiler/guides/builders/color-palettes.md)         | The color palettes of Sass files, as one JSON file        |
| `daffDocsSource`            | A builder of your own                                                                                     | Anything else                                             |

Each builder guide has an example, its options, and what it writes. For anything else, [write a builder](/libs/docs-compiler/guides/write-a-builder.md).

A source of a built-in builder that finds no docs in its `source` fails the build, so that a wrong folder doesn't go unnoticed.

### `source`

Every source has a `source`: where its docs are read from, relative to `root`. The `markdown` and `angular-components` builders take one folder:

```ts
daffDocsMarkdown({ source: 'docs/guides' });
```

The `packages` builder and the API builders take a glob, or a list of globs. A glob that starts with `!` leaves out what it matches:

```ts
daffDocsPackages({ source: ['libs/*', 'tools/*', '!libs/design']});
```

The last glob that matches a folder decides, so a glob can list a folder inside one that an earlier glob left out:

```ts
daffDocsPackages({ source: ['tools/*', '!tools/eslint', 'tools/eslint/config']});
```

### A builder of your own

Import your builder and give it to `daffDocsSource` with its options. The options are checked against the ones that your builder declares:

```ts
import changelog from './docs/changelog';

daffDocsTree({
  path: '/changelog',
  sources: [daffDocsSource(changelog, { source: 'CHANGELOG.md' })],
});
```

To write your own, refer to [Write a builder](/libs/docs-compiler/guides/write-a-builder.md).

### Sources without the functions

A source is an object with a `builder` and the builder's options. The functions only create it. Each built-in builder is exported from its entry point, such as `daffDocsMarkdownBuilder` from `@daffodil/docs-compiler/markdown`:

```ts
import { daffDocsMarkdownBuilder } from '@daffodil/docs-compiler/markdown';

const guides = { builder: daffDocsMarkdownBuilder, source: 'docs/guides' };
```

Use the functions instead when you can. TypeScript doesn't check the options of an object that you write out, and your editor shows no docs for its keys.

## Type the docs in your site

`DaffDocsOf` is the type of every file that your config writes. It comes from the builders of your sources and outputs. Import the type of your config in your site:

```ts
import type { DaffDocsOf } from '@daffodil/docs-compiler';

import type config from '../docs.config';

type Doc = DaffDocsOf<typeof config>;
```

For the config at the top of this guide, `Doc` is `DaffArticleDoc | DaffDocsNavIndex`: the pages of the markdown source, and its navigation index. Add a `daffDocsTypeScriptApi` source and `Doc` also has its API docs. Remove it and they are gone, so your site can't check for a doc that it never gets.

Each built-in builder writes these types:

| Builder                                             | Types                                                                                        |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `markdown` and `packages`                           | `DaffArticleDoc`, `DaffDocsNavIndex`                                                         |
| `typescript-api`, `angular-api`, and `daffodil-api` | `DaffApiDoc`, `DaffApiPackageDoc`, `DaffDocsNavIndex<DaffApiNavDoc \| DaffApiNavPackageDoc>` |
| `angular-components`                                | `DaffPackageGuideDoc`, `DaffDocsNavIndex<DaffAngularComponentNavDoc>`                        |

A builder of your own adds the type that it declares. Refer to [Type what your builder writes](/libs/docs-compiler/guides/write-a-builder.md#type-what-your-builder-writes).

Create the config with `defineDocsConfig`. It keeps the builder of each source in the type of the config. Without it, TypeScript forgets which builder each source has, and `Doc` doesn't match your config.

> [!NOTE]
> `import type` adds no code to your site. TypeScript still checks the config file, and the files it imports, with the `tsconfig` of your site. If they import Node.js modules, your site's `tsconfig` needs the Node.js types.

## Load a config

`daffDocsLoadConfig` loads a config file and returns the config that the compiler runs. The `daff-docs-compiler` command uses it, and so can your own scripts:

```ts
import {
  daffDocsCreateCompiler,
  daffDocsLoadConfig,
} from '@daffodil/docs-compiler';

const config = await daffDocsLoadConfig('docs.config.ts', __dirname);
await daffDocsCreateCompiler(config).build();
```
