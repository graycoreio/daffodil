# @daffodil/docs-compiler

`@daffodil/docs-compiler` turns markdown files into JSON docs that a docs site renders. It is incremental. In [watch mode](/libs/docs-compiler/guides/watch.md), it only reads the files that changed, only renders the docs that need it, and only writes the output files whose content changed.

This is a private package for contributors to the Daffodil docs.

## Overview

To learn what trees, sources, builders, and plugins are and how they fit together, start with the [architecture guide](/libs/docs-compiler/guides/architecture.md). To set up your docs, read the [docs config guide](/libs/docs-compiler/guides/docs-config.md). To learn what each stage of a build does, read [Build stages](/libs/docs-compiler/guides/build-stages.md). To write a plugin, read [Plugin hooks](/libs/docs-compiler/guides/plugin-hooks.md).

A build has three stages:

1. Extract: each source file becomes one or more records. A record is a plain object that describes one doc.
2. Link: the compiler resolves links and symbols across all records, and renders markdown to HTML.
3. Emit: the compiler writes each record that has an output path as JSON, along with any files that plugins add.

The compiler skips the build if nothing changed, and reuses its work between the builds of one process. Refer to [Caching](/libs/docs-compiler/guides/caching.md).

## Docs config

A docs config lists the trees of your docs. A tree is the docs served at one URL path, with one navigation. One or more sources fill it, and the builder of each source reads it and writes its docs:

```ts
import {
  daffDocsMarkdown,
  daffDocsTree,
  daffDocsTypeScriptApi,
  defineDocsConfig,
} from '@daffodil/docs-compiler';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  trees: [
    daffDocsTree({
      path: '/docs/guides',
      sources: [daffDocsMarkdown({ source: 'docs/guides' })],
    }),
    daffDocsTree({
      path: '/docs/api',
      sources: [daffDocsTypeScriptApi({ source: 'libs/*' })],
    }),
  ],
});
```

For every option, with an example of each, refer to the [docs config guide](/libs/docs-compiler/guides/docs-config.md).

## Built-in builders

| Builder                                                                                                   | Builds                                                    |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| [`@daffodil/docs-compiler/markdown`](/libs/docs-compiler/guides/builders/markdown.md)                     | A folder of markdown pages                                |
| [`@daffodil/docs-compiler/packages`](/libs/docs-compiler/guides/builders/packages.md)                     | The READMEs and guides of packages                        |
| [`@daffodil/docs-compiler/typescript-api`](/libs/docs-compiler/guides/builders/typescript-api.md)         | API docs of TypeScript packages                           |
| [`@daffodil/docs-compiler/angular-api`](/libs/docs-compiler/guides/builders/angular-api.md)               | API docs of Angular packages                              |
| [`@daffodil/docs-compiler/daffodil-api`](/libs/docs-compiler/guides/builders/daffodil-api.md)             | API docs of packages in the Daffodil ecosystem            |
| [`@daffodil/docs-compiler/angular-components`](/libs/docs-compiler/guides/builders/angular-components.md) | An Angular component library, with one page per component |
| [`@daffodil/docs-compiler/color-palettes`](/libs/docs-compiler/guides/builders/color-palettes.md)         | The color palettes of Sass files, as one JSON file        |

To build something that they don't, [write a builder](/libs/docs-compiler/guides/write-a-builder.md).

## Links

Link to another doc by its source path, relative to `root`:

```markdown
See the [cart package](/libs/cart/README.md#usage).
```

The link stage replaces the target with the path of the record that has it as an alias. It keeps the anchor. The link above becomes `/packages/cart#usage`. A link to an anchor on the same page, like `#usage`, is resolved against the path of the doc.

Links with a scheme, like `https:` or `mailto:`, and protocol-relative links stay as they are.

> [!WARNING]
> If no record has the target as an alias, the compiler asks each plugin's `resolve.link` in order. If none of them resolves it, the link is dead. A dead link stays as it is written in the source. The compiler doesn't guess a URL for it. The [`deadLinks`](/libs/docs-compiler/guides/docs-config.md#deadlinks) option decides what happens. The build lists each dead link once per file, however often the file has it.

Links in the JSDoc of the API docs, such as `[the guide](/libs/cart/guides/drivers.md)`, resolve the same way. The API docs are rendered before the other docs, so a link to a page that isn't an API doc is resolved after the link stage, and a dead one is listed with the TypeScript file that has it.

A `{@link}` in JSDoc to a symbol that no source has is also a dead link. It isn't kept as written: only its text stays.

> [!WARNING]
> Links in files that come from another site can lead there instead. Refer to [`linkBases`](/libs/docs-compiler/guides/docs-config.md#linkbases).

Two records with the same alias fail the build. So do two files with the same output path.

## Images

An image in markdown is written as an `<img>` with the `daff-article-image` class, `loading="lazy"`, and `decoding="async"`. Style the class in your site.

To show an image of your own, save it as a WebP, put it in a folder of [`imageBases`](/libs/docs-compiler/guides/docs-config.md#imagebases), and write the path of its file from the root, with a leading slash:

```markdown
![The Create menu](/src/assets/docs/deploy/menu.webp)
```

The link stage replaces the path with the URL that the folder is served at, and adds the `width` and `height` of the image, so the page doesn't shift when the image loads. GitHub shows the same image when it renders the markdown file.

> [!WARNING]
> Only WebP images are supported. A path into a folder of `imageBases` to any other kind of file fails the build, and a path that has no such file is a dead link. An image outside of those folders, such as one with a full URL, stays as it is written and gets no size.

## Output

The emit stage will only write a file if its content differs from what is on disk. Tools that watch the output, like a dev server, will only see the files that changed.

The compiler deletes the files of docs that you removed, and leaves the files of other tools in `outDir` alone. It keeps track of its files in `.docs-compiler.json`. Refer to [The output manifest](/libs/docs-compiler/guides/output-manifest.md).

## Contract

`@daffodil/docs-compiler/contract` has the types of the JSON docs and the helpers that read them. A site that renders the docs imports them from there. `daffDocsGetAssetPath` returns the file of a page, relative to `outDir`, which is the page's URL path with `.json`, so the file of `/handbook/intro` is `handbook/intro.json`. Capital letters are made safe, so the file of `/docs/api/cart/DaffCart` is `docs/api/cart/d_affc_art.json`. It throws for a path that could leave `outDir`. The entry point has no Node.js code, so it can run in a browser:

```ts
import { daffDocsGetAssetPath } from '@daffodil/docs-compiler/contract';
```

The `angular-components` builder has types of its own, for its component pages. They are in `@daffodil/docs-compiler/angular-components/contract`. The `color-palettes` builder has types for the palettes it writes, in `@daffodil/docs-compiler/color-palettes/contract`.

`DaffDocsOf` gives the types of the files that your config writes. Refer to [Type the docs in your site](/libs/docs-compiler/guides/docs-config.md#type-the-docs-in-your-site).

`@daffodil/docs` exports the same types and helpers. Angular app code imports them from `@daffodil/docs`, and code that runs in Node.js, like a docs config or a builder, imports them from `@daffodil/docs-compiler/contract`.

## Usage with TypeScript

To build the docs from your own script, create a compiler for your config, and call `build`:

```ts
import {
  daffDocsCreateCompiler,
  daffDocsLoadConfig,
} from '@daffodil/docs-compiler';

const config = await daffDocsLoadConfig('docs.config.ts', process.cwd());
const compiler = daffDocsCreateCompiler(config);

await compiler.build();
```

If you call `build` again on the same compiler, it [reuses the work](/libs/docs-compiler/guides/caching.md#caches-in-memory) of the last build.

To build each time a file changes, call `watch` instead:

```ts
const watcher = await compiler.watch();

// later
await watcher.close();
```

For its options, refer to [Watch mode](/libs/docs-compiler/guides/watch.md#use-it-in-a-script).

## CLI

```bash
daff-docs-compiler build
daff-docs-compiler watch
```

- `build` builds the docs once. If the config has [`openGraph`](/libs/docs-compiler/guides/docs-config.md#opengraph), it also renders the images.
- `watch` builds the docs again each time a source file changes. Refer to [Watch mode](/libs/docs-compiler/guides/watch.md).

| Option             | Description                                                                             |
| ------------------ | --------------------------------------------------------------------------------------- |
| `--config <file>`  | The config file. Defaults to `docs.config.ts` or `docs.config.js` in the current folder |
| `--out-dir <dir>`  | Where to write the docs, instead of the `outDir` of the config                          |
| `--force`          | Build even if [nothing changed](/libs/docs-compiler/guides/caching.md#skipped-builds)   |
| `--skip-og-images` | Don't render the Open Graph images. Only for `build`                                    |

### Config files

The config is a TypeScript or a JavaScript file that default-exports the config. Use TypeScript if you want type checking.

`docs.config.ts`:

```ts
import {
  daffDocsMarkdown,
  daffDocsTree,
  defineDocsConfig,
} from '@daffodil/docs-compiler';

export default defineDocsConfig({
  outDir: 'dist/docs',
  trees: [daffDocsTree({ path: '/docs/guides', sources: [daffDocsMarkdown({ source: 'docs/guides' })]})],
});
```

JavaScript works too, in `docs.config.mjs` or `docs.config.js`. You don't need to compile a TypeScript config or builder first.
