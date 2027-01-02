---
description: Write a builder for the Daffodil docs compiler to read docs that no built-in builder reads, or to write files in a format of your own.
---

# Write a builder

Write a builder when no [built-in builder](/libs/docs-compiler/guides/docs-config.md#source-functions) can read your docs, or when you need a file in a format of your own. To only change docs that a built-in builder already makes, write a [plugin](/libs/docs-compiler/guides/plugin-hooks.md), and return it from a small builder.

A builder is a module that default-exports an object with a `name` and a `setup` function. `setup` runs once for each source that uses the builder, when the config loads. It gets the source from the config, with the path of its tree, and returns what the source adds to the build.

## Build pages

This builder makes a page from each markdown file in a folder of recipes. Save it as `docs/recipes-builder.ts`, next to your config:

```ts
import type { DaffDocsBuilder } from '@daffodil/docs-compiler';
import { daffDocsGetAssetPath } from '@daffodil/docs-compiler/contract';

const recipes: DaffDocsBuilder = {
  name: 'recipes',
  cacheable: true,
  setup: (input, context) => ({
    collections: [
      {
        name: context.name,
        base: <string>input.source,
        include: ['**/*.md'],
        transform: (record) => {
          const path = `${input.path}/${record.id}`;

          return { ...record, sourceName: context.name, path, outputPath: daffDocsGetAssetPath(path) };
        },
      },
    ],
    nav: { collections: [context.name]},
  }),
};

export default recipes;
```

Then import it in your config, and give it to a source of a tree with `daffDocsSource`:

```ts
import {
  daffDocsSource,
  daffDocsTree,
  defineDocsConfig,
} from '@daffodil/docs-compiler';

import recipes from './docs/recipes-builder';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  trees: [
    daffDocsTree({
      path: '/docs/recipes',
      sources: [daffDocsSource(recipes, { source: 'docs/recipes' })],
    }),
  ],
});
```

The file `docs/recipes/soup.md` is now the page `/docs/recipes/soup`. It is in the tree's navigation index, the search index, and the routes file, and the docs of other trees can link to it. The tree can have other sources too, such as a `daffDocsMarkdown` source, and their pages share its navigation.

The `transform` gives each page its URL path and its `sourceName`, the name of its source, which its breadcrumbs are found by. The build fails if a page has no `sourceName`, `path`, or `tableOfContents`. The search index reads the `path` and the `tableOfContents`, and the markdown extractor adds the `tableOfContents`.

## Write a file of your own format

This builder writes one JSON file with the names of the packages that `source` matches:

```ts
import {
  type DaffDocsBuilder,
  daffDocsPackageFolders,
} from '@daffodil/docs-compiler';

const packageList: DaffDocsBuilder = {
  name: 'package-list',
  cacheable: true,
  setup: (input, context) => ({
    plugins: [
      {
        name: 'package-list',
        cacheable: true,
        emit: (_, buildContext) => [
          {
            path: context.outputFolder,
            content: JSON.stringify(daffDocsPackageFolders(input.source, buildContext.root).map((pkg) => pkg.name)),
          },
        ],
      },
    ],
  }),
};

export default packageList;
```

`daffDocsPackageFolders` lists the folders that a source's `source` matches, without the private packages.

Save it as `docs/package-list.ts`. The file is not a page and has no navigation, so it is an output, with the path that the builder writes to:

<!-- eslint-skip -->

```ts
import packageList from './docs/package-list';

outputs: [
  daffDocsOutput('/docs/package-list.json', daffDocsSource(packageList, { source: 'libs/*' })),
],
```

With the packages `libs/cart` and `libs/order`, the build writes this to `docs/package-list.json` in the `outDir`:

```json
["cart", "order"]
```

## Add options

An option is a setting that the docs config passes to your builder, so that you can change what it does without changing its code. For example, the package list above has the names of folders, like `cart`. One site may want the npm names instead, like `@acme/cart`.

You choose the name of the option. Here it is `scope`, and the config sets it on the source, next to `source`:

```ts
daffDocsOutput('/docs/package-list.json', daffDocsSource(packageList, { source: 'libs/*', scope: '@acme' }));
```

`setup` gets the whole source as its first argument, so the builder reads the option from `input.scope`. To tell TypeScript about the option, add its type to `DaffDocsBuilder`:

```ts
import {
  type DaffDocsBuilder,
  daffDocsPackageFolders,
} from '@daffodil/docs-compiler';

interface PackageListOptions {
  scope?: string;
}

const packageList: DaffDocsBuilder<PackageListOptions> = {
  name: 'package-list',
  cacheable: true,
  setup: (input, context) => {
    const prefix = input.scope ? `${input.scope}/` : '';

    return {
      plugins: [
        {
          name: 'package-list',
          cacheable: true,
          emit: (_, buildContext) => [
            {
              path: context.outputFolder,
              content: JSON.stringify(daffDocsPackageFolders(input.source, buildContext.root).map((pkg) => `${prefix}${pkg.name}`)),
            },
          ],
        },
      ],
    };
  },
};

export default packageList;
```

The file is now:

```json
["@acme/cart", "@acme/order"]
```

Without `scope`, it is `["cart", "order"]` as before.

`daffDocsSource` checks the options of a source against this type, so a misspelled option, or one of the wrong type, fails the type check of the config. A JavaScript config isn't type-checked, so if your builder can't work without an option, also throw an error in `setup` when it is missing.

## Type what your builder writes

A site types the files that it reads with [`DaffDocsOf`](/libs/docs-compiler/guides/docs-config.md#type-the-docs-in-your-site). To add the files of your builder, give their type as the second type parameter of `DaffDocsBuilder`. The package list writes a list of names:

```ts
import type { DaffDocsBuilder } from '@daffodil/docs-compiler';

interface PackageListOptions {
  scope?: string;
}

type PackageList = Array<string>;

const packageList: DaffDocsBuilder<PackageListOptions, PackageList> = {
  // ...
};
```

`DaffDocsOf` of a config with a source or output of this builder now has `PackageList`. The config has to give the builder itself, not its module name:

```ts
import {
  daffDocsOutput,
  daffDocsSource,
  defineDocsConfig,
} from '@daffodil/docs-compiler';

import packageList from './docs/package-list';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  trees: [],
  outputs: [daffDocsOutput('/docs/package-list.json', daffDocsSource(packageList, { source: 'libs/*' }))],
});
```

A builder without the type parameter adds nothing to `DaffDocsOf`.

## What `setup` returns

Every field is optional:

| Field         | Description                                                                                                   |
| ------------- | ------------------------------------------------------------------------------------------------------------- |
| `collections` | The [collections](#collections) of source files that the source reads.                                        |
| `plugins`     | The [plugins](/libs/docs-compiler/guides/plugin-hooks.md) that do the source's work.                          |
| `nav`         | The collections that the source adds to its tree's navigation index, with an `item` mapper and fixed `roots`. |
| `routes`      | Returns the URL paths of pages that a plugin writes as files.                                                 |

An output has no navigation index, so a builder that returns `nav` fails the build when it is used as an output.

When the top level items of a tree are each browsed on their own, like the packages of the packages builder, set `split` in `nav`. The tree's index then lists its top level items without their children, each with the path of its first page, and the children of an item are written to an index of its own, `<id>/index.json` in the tree's folder.

### Collections

A collection is a set of source files that are documented the same way. Builders return them, and a docs config has none.

| Option      | Description                                                                                                                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`      | The name of the collection. Records keep it in `collection`, and the markdown extractor uses it in paths.                                                                                  |
| `base`      | The folder that `include` is relative to. It is relative to `root`.                                                                                                                        |
| `include`   | Globs of the files in the collection, relative to `base`. Files are read in the order of the globs, and alphabetically within a glob. A file that matches more than one glob is read once. |
| `exclude`   | Globs of files to leave out.                                                                                                                                                               |
| `type`      | The type of the collection's records. Defaults to `article`.                                                                                                                               |
| `transform` | Changes each record of the collection. It runs before the plugins' `transform` hooks and has the same rules.                                                                               |
| `fields`    | Returns the fields that the collection adds to each of its pages. Refer to [Pages](#pages).                                                                                                |
| `serialize` | Returns what is written for a record, in place of the page. Use it only for records that are not pages.                                                                                    |

Two collections can include the same file. Each collection gets its own records for it.

### Markdown records

The compiler turns each `.md` file of a collection into one record. A `transform` can change any of these fields:

| Field             | Default                                                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `title`           | The text of the first `#` heading. A file without one fails the build.                                                                     |
| `id`              | The path of the file inside `base`, without the extension. A `README.md` or `index.md` file takes the id of its folder.                    |
| `path`            | `/<collection>/<id>`                                                                                                                       |
| `outputPath`      | The file that `daffDocsGetAssetPath` gives for the `path`. If you change the `path`, change this too. The build fails if they don't match. |
| `sourcePath`      | The path of the file relative to `root`, with a leading slash.                                                                             |
| `aliases`         | The link targets that resolve to the record, which is only the source path.                                                                |
| `tableOfContents` | The headings of the file.                                                                                                                  |

For how the markdown is rendered, refer to [What you can write](/libs/docs-compiler/guides/builders/markdown.md#what-you-can-write).

### Pages

The compiler writes a page for each record that has an output path. `daffDocsSerializeRecord` writes it. A page has these fields, which `DaffDocsPageFields` types:

| Field             | Description                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`              | The path of the page. A page has the same id everywhere, such as in the search index.                                                                                                                                                                                                                                                                                                                                 |
| `type`            | The type of the record, which says which component renders the page, such as `article`.                                                                                                                                                                                                                                                                                                                               |
| `path`            | The URL path of the page.                                                                                                                                                                                                                                                                                                                                                                                             |
| `title`           | The title of the page.                                                                                                                                                                                                                                                                                                                                                                                                |
| `breadcrumbs`     | The breadcrumbs of the page. Empty if no plugin adds them.                                                                                                                                                                                                                                                                                                                                                            |
| `sourcePath`      | The path of the source file relative to `root`, with a leading slash.                                                                                                                                                                                                                                                                                                                                                 |
| `contents`        | The rendered HTML.                                                                                                                                                                                                                                                                                                                                                                                                    |
| `tableOfContents` | The headings of the page, each with its `content`, `slug`, and `lvl`.                                                                                                                                                                                                                                                                                                                                                 |
| `og`              | The path of the page's Open Graph image. Only if the config has [`openGraph`](/libs/docs-compiler/guides/docs-config.md#opengraph), and the page has its own image.                                                                                                                                                                                                                                                   |
| `meta`            | The values of the page's meta tags. Its `description` is the record's `description`, which the markdown extractor reads from the [front matter](/libs/docs-compiler/guides/builders/markdown.md#front-matter) of a file, or else the text of the first paragraph of `contents`. Its `title` is the record's `metaTitle`, which the extractor reads from the `title` of the front matter. Only if the page has either. |

A record that has an output path but no path fails the build.

A site that needs more fields on its pages returns them from the collection's `fields`. They are written at the top level of the page, next to the fields above, and can't replace them. The type parameter of `DaffDocsCollection` types them:

```ts
import type { DaffDocsCollection } from '@daffodil/docs-compiler';

const guides: DaffDocsCollection<{ audience: string }> = {
  name: 'guides',
  base: 'docs/guides',
  include: ['**/*.md'],
  fields: () => ({ audience: 'developers' }),
};
```

The fields stay at the top level, and are not nested in an object of their own, because they are fields of the site's page types. A site reads them where it reads the rest of the page.

## What `setup` gets

`setup` gets the source, without its `builder`, with the builder's own options, and with the `path` and `title` of its tree, or the `path` of its output. It also gets a context. The context has the absolute `root`, the `outputFolder` of the tree or output relative to `outDir`, a `name` that no other source of the build has, and `shared`. Use `name` to name the source's collections, since the sources of a tree share its path. `shared(key, create)` returns the same value to every source of a build. Use it to share a plugin and its state between sources. A plugin that more than one source returns is added once.

## Test your builder

The compiler writes what your builder returns, and doesn't check that it is right. Test that yourself: build a few small files with your builder, and compare the output with what you expect. This test does that for the [package list](#write-a-file-of-your-own-format):

```ts
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  expect,
  it,
} from 'vitest';

import {
  daffDocsCreateCompiler,
  daffDocsResolveConfig,
} from '@daffodil/docs-compiler';

import packageList from './package-list';

it('should list the packages', async () => {
  // two packages to read
  const root = mkdtempSync(join(tmpdir(), 'package-list-'));
  ['cart', 'order'].forEach((name) => {
    mkdirSync(join(root, 'libs', name), { recursive: true });
    writeFileSync(join(root, 'libs', name, 'package.json'), JSON.stringify({ name: `@acme/${name}` }));
  });

  // a build with only your builder
  const config = await daffDocsResolveConfig(
    {
      root,
      outDir: 'out',
      trees: [],
      outputs: [{ path: '/docs/package-list.json', builder: packageList, source: 'libs/*' }],
    },
    join(root, 'docs.config.ts'),
  );
  await daffDocsCreateCompiler(config).build();

  // the file that the build wrote
  const file = readFileSync(join(root, 'out/docs/package-list.json'), 'utf8');
  expect(JSON.parse(file)).toEqual(['cart', 'order']);
});
```

## Skip builds when nothing changed

If no file changed since the last build, the compiler skips the build. To do that, it has to know every file that the docs were made from. It knows the files of your [collections](#collections), but not the files that your own code reads.

`cacheable: true` is your promise that the compiler knows those too. To keep it, read files with the compiler's functions instead of `node:fs`. They read the file, and also tell the compiler that the docs depend on it:

| Instead of                                     | Use                                                                                 |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| `readFileSync(file, 'utf8')`                   | `daffDocsReadInput(file)`, which returns `undefined` if the file doesn't exist      |
| `readFileSync(file)`                           | `daffDocsReadInputBytes(file)`, which returns `undefined` if the file doesn't exist |
| `existsSync(file)`                             | `daffDocsInputExists(file)`                                                         |
| `readdirSync(folder, { withFileTypes: true })` | `daffDocsReadInputFolder(folder)`                                                   |
| Reading a `package.json`                       | `daffDocsReadPackageJson(folder)`                                                   |
| Finding package folders with a glob            | `daffDocsPackageFolders(source, root)`                                              |

For example, this builder copies a list of authors to the docs:

```ts
import { join } from 'node:path';

import {
  type DaffDocsBuilder,
  daffDocsReadInput,
} from '@daffodil/docs-compiler';

const authors: DaffDocsBuilder = {
  name: 'authors',
  cacheable: true,
  setup: (input, context) => ({
    plugins: [
      {
        name: 'authors',
        cacheable: true,
        emit: (_, { root }) => [
          {
            path: context.outputFolder,
            content: daffDocsReadInput(join(root, <string>input.source)) ?? '[]',
          },
        ],
      },
    ],
  }),
};

export default authors;
```

When you add an author to the source file, the next build writes the new list. When you change nothing, the next build is skipped.

What happens depends on whether you set `cacheable`, and how you read files:

| `cacheable` | Files are read with      | Result                                                                                                            |
| ----------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `true`      | The compiler's functions | Builds are skipped when nothing changed.                                                                          |
| Not set     | Anything                 | The docs are right, but every build runs in full, also for the other sources.                                     |
| `true`      | `node:fs`                | The docs can be out of date. If you add an author, the build is skipped and the old list stays, without an error. |

Set it on the builder for what `setup` reads, and on each plugin for what its hooks read. If one of them doesn't have it, no build is skipped. Leave it out if your output depends on something other than files, such as the date or a web request.

For what else starts a build, refer to [What starts a build](/libs/docs-compiler/guides/caching.md#what-starts-a-build).
