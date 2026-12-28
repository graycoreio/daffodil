---
description: Change docs during a build with the plugin hooks of the Daffodil docs compiler, including transforms, resolvers, and custom markdown rendering.
---

# Plugin hooks

A plugin changes what happens to docs during a build. It is an object with a `name` and any of the hooks on this page. For when each hook runs, refer to [Build stages](/libs/docs-compiler/guides/build-stages.md).

## Choose a hook

| Hook         | Use it to                                               | What it does                                                                                                              |
| ------------ | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `setup`      | Load data that the other hooks need                     | Runs before each build. It can be async.                                                                                  |
| `extractors` | Read a new kind of source file                          | Lists extractors. Each has a `name`, a `test` for the file's source path, and an `extract` function that returns records. |
| `transform`  | Change or drop a record, without looking at others      | Gets one record after it is extracted, and returns the changed record, or `null` to drop it.                              |
| `derive`     | Add a page that has no source file                      | Returns new records, made from the other records.                                                                         |
| `resolve`    | Decide where a link or a symbol leads                   | Answers for the symbols and links that no record matches. Refer to [Resolvers](#resolvers).                               |
| `link`       | Change a page, based on other pages                     | Gets the graph after the markdown is rendered, and returns the changed graph.                                             |
| `emit`       | Write a file that isn't a page, such as a list          | Returns files, each with a `path` relative to `outDir` and a `content` string.                                            |
| `watch`      | Build again when a file outside the collections changes | Returns the files, relative to `root`.                                                                                    |

## Examples

Each example is a whole plugin. To use one, return it from a [builder](/libs/docs-compiler/guides/write-a-builder.md) of your own, and give the builder to a source of your docs config with `daffDocsSource`. This builder reads the `.txt` files of its source, and returns the plugin of the [`extractors`](#extractors) example:

```ts
import type { DaffDocsBuilder } from '@daffodil/docs-compiler';

import { textPages } from './text-pages';

const textBuilder: DaffDocsBuilder = {
  name: 'text',
  setup: (input, context) => ({
    collections: [{ name: context.name, base: <string>input.source, include: ['**/*.txt']}],
    plugins: [textPages],
  }),
};

export default textBuilder;
```

A plugin gets the records of every source, not only of the source that added it. To change the records of one source, check `record.collection`. For a `markdown` or `angular-components` source, it is the name of the source: the path of its tree, such as `/docs/guides`, followed by `#2`, `#3`, and so on for the later sources of the same tree. For a `packages` source, the folder of the packages follows, such as `/docs/packages:libs`.

### `setup`

Load the version of the site before each build, for the `emit` hook to write:

```ts
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { DaffDocsPlugin } from '@daffodil/docs-compiler';

export const siteVersion = (): DaffDocsPlugin => {
  let version: string;

  return {
    name: 'site-version',
    setup: async ({ root }) => {
      version = JSON.parse(await readFile(join(root, 'package.json'), 'utf8')).version;
    },
    emit: () => [{ path: 'version.json', content: JSON.stringify({ version }) }],
  };
};
```

### `extractors`

Make a page from each `.txt` file. A collection has to include the files, as in the builder above:

```ts
import type { DaffDocsPlugin } from '@daffodil/docs-compiler';
import { daffDocsGetAssetPath } from '@daffodil/docs-compiler/contract';

export const textPages: DaffDocsPlugin = {
  name: 'text-pages',
  extractors: [
    {
      name: 'text',
      test: (file) => file.endsWith('.txt'),
      extract: (file) => {
        const id = file.relativePath.replace(/\.txt$/, '');
        const path = `${file.collection}/${id}`;
        const [title, ...lines] = file.content.split('\n');

        return [
          {
            collection: file.collection,
            sourceName: file.collection,
            type: file.type,
            id,
            title,
            path,
            outputPath: daffDocsGetAssetPath(path),
            sourcePath: file.path,
            aliases: [file.path],
            tableOfContents: [],
            markdown: lines.join('\n'),
          },
        ];
      },
    },
  ],
};
```

The `aliases` are the link targets that lead to the page. Without them, a link to the `.txt` file is a dead link.

Every page needs a `sourceName`, a `path`, and a `tableOfContents`. The breadcrumbs of a page are found by its `sourceName`, the name of the source that it belongs to, and the search index reads the `path` and the `tableOfContents`. The build fails without one of them.

### `transform`

Leave out the pages of the site whose title starts with "Draft":

```ts
import type { DaffDocsPlugin } from '@daffodil/docs-compiler';

export const withoutDrafts: DaffDocsPlugin = {
  name: 'without-drafts',
  transform: (record) => (record.title.startsWith('Draft') ? null : record),
};
```

### `derive`

Add a page that lists every guide. Its markdown links to the source files, and the link stage turns them into URLs:

```ts
import type { DaffDocsPlugin } from '@daffodil/docs-compiler';

export const allGuides: DaffDocsPlugin = {
  name: 'all-guides',
  derive: (records) => [
    {
      collection: '/docs/guides',
      type: 'article',
      id: 'all',
      relativePath: 'all.md',
      title: 'All guides',
      tableOfContents: [],
      markdown: records
        .filter((record) => record.collection === '/docs/guides' && record.path)
        .map((record) => `- [${record.title}](${record.sourcePath})`)
        .join('\n'),
    },
  ],
};
```

The record is in the collection of the guides, so it goes through the transform of that collection. The transform gives the page the URL path `/docs/guides/all`, as if there were a file `all.md` in the source folder.

### `resolve`

Send links to the changelog, which isn't a page of the site, to GitHub:

```ts
import type { DaffDocsPlugin } from '@daffodil/docs-compiler';

export const changelogLink: DaffDocsPlugin = {
  name: 'changelog-link',
  resolve: {
    link: (href) => (href === '/CHANGELOG.md' ? 'https://github.com/acme/shop/blob/main/CHANGELOG.md' : undefined),
    key: () => 'changelog-link',
  },
};
```

The `key` never changes here, because the answers of the resolver don't.

### `link`

End each guide with a link to the next one:

```ts
import type { DaffDocsPlugin } from '@daffodil/docs-compiler';

export const nextGuide: DaffDocsPlugin = {
  name: 'next-guide',
  link: (graph, { renderMarkdown }) => {
    const guides = graph.records.filter((record) => record.collection === '/docs/guides' && record.path && record.sourcePath);

    return {
      ...graph,
      records: graph.records.map((record) => {
        const index = guides.indexOf(record);
        const next = index === -1 ? undefined : guides[index + 1];

        return next ? { ...record, contents: `${record.contents}${renderMarkdown(`Next: [${next.title}](${next.sourcePath})`, record)}` } : record;
      }),
    };
  },
};
```

### `emit`

Write a file with the URL path of every page:

```ts
import type { DaffDocsPlugin } from '@daffodil/docs-compiler';

export const pageList: DaffDocsPlugin = {
  name: 'page-list',
  emit: (graph) => [
    {
      path: 'pages.txt',
      content: graph.records.flatMap((record) => record.path ?? []).join('\n'),
    },
  ],
};
```

### `watch`

Build again when a file that the plugin reads changes. This plugin copies `redirects.json` to the docs:

```ts
import { join } from 'node:path';

import {
  type DaffDocsPlugin,
  daffDocsReadInput,
} from '@daffodil/docs-compiler';

export const redirects: DaffDocsPlugin = {
  name: 'redirects',
  cacheable: true,
  watch: () => ['redirects.json'],
  emit: (_, { root }) => [
    {
      path: 'redirects.json',
      content: daffDocsReadInput(join(root, 'redirects.json')) ?? '{}',
    },
  ],
};
```

## What a hook gets

Every hook gets a context with the `config`, the absolute `root` and `outDir`, and a `warn` function. A warning doesn't fail the build. The `link` hook also gets `renderMarkdown`, which renders markdown with the same link and symbol resolution as a record's contents, `resolveLink`, which resolves one link the same way, and `deadLink`, which adds a link to the list of dead links with the file that has it.

Hooks return new values and never change their input.

## Skip builds when nothing changed

Set `cacheable: true` on a plugin if the compiler knows every file that its hooks read: the records, the files that `watch` returns, and files that you read with the compiler's functions, such as `daffDocsReadInput`. Without it, every build runs in full. If you set it and read a file with `node:fs`, the docs can be out of date. For the functions and an example, refer to [Skip builds when nothing changed](/libs/docs-compiler/guides/write-a-builder.md#skip-builds-when-nothing-changed) in the builder guide.

## Order

- Within a hook, plugins run in the order of the `plugins` array.
- A plugin's extractors are tried before the built-in markdown extractor. The first extractor whose `test` matches handles the file. A file that no extractor handles fails the build.
- The collection's `transform` runs before the plugins' `transform` hooks.
- Each `derive` hook sees the records from the collections and from the `derive` hooks before it.
- Derived records go through the `transform` hooks and the link stage like any other record.
- The `link` hooks run after the built-in link step, in order. Dead links are reported after all `link` hooks run, so links that `renderMarkdown` renders are checked too.

## Transforms must be pure

The records that `transform` returns are cached with their source file. If the file doesn't change, the next build reuses them without calling `transform` again. So a `transform` must only depend on the record it gets. Anything that reads other records belongs in `derive` or `link`.

## Resolvers

A resolver has up to four functions:

- `symbol(name)` returns the path of the page that documents a symbol.
- `link(href, from, source)` returns the path that a link target resolves to. `source` is the file that has the link: the source file of `from`, or the TypeScript file of an API doc.
- `image(href, from, source)` returns the `src` of an image in markdown, and its `width` and `height` if they are known. Return `null` for an image that is missing, which is a dead link, and `undefined` for an image that the resolver doesn't answer for.
- `key()` returns a value that changes when the resolver's answers change.

Rendered markdown is only reused between builds if every resolver has a `key`. If a resolver has no `key`, every doc is rendered in every build.

## Render markdown yourself

A plugin that renders markdown outside the link stage, with its own link and symbol resolution, can create a renderer with `daffDocsCreateMarkdownRenderer`. It takes a `symbol` and a `link` resolver, which return a URL path or `undefined`, and a `deadLink` callback for links that `link` doesn't resolve. The renderer takes the markdown and the URL path of its doc, which same-page anchors are resolved against. `daffDocsLinkSymbols` links the symbols in a piece of HTML the same way.

```ts
import { daffDocsCreateMarkdownRenderer } from '@daffodil/docs-compiler';

const symbols = new Map([['DaffCart', '/docs/api/cart/DaffCart']]);
const pages = new Map([['/docs/guides/cart.md', '/docs/guides/cart']]);

const render = daffDocsCreateMarkdownRenderer({
  symbol: (name) => symbols.get(name),
  link: (href) => pages.get(href),
  deadLink: (href) => console.warn(`dead link: ${href}`),
});

render('See `DaffCart` and [the guide](/docs/guides/cart.md).', '/docs/api/cart');
```
