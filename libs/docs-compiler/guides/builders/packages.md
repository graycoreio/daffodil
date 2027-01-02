---
description: Build the READMEs and guides of many packages at once with the packages builder of the Daffodil docs compiler.
---

# Packages builder

`@daffodil/docs-compiler/packages` builds the docs of packages. It works like the [markdown builder](/libs/docs-compiler/guides/builders/markdown.md), for many package folders at once.

## Example

Create a source of this builder with `daffDocsPackages`:

```ts
import {
  daffDocsPackages,
  daffDocsTree,
  defineDocsConfig,
} from '@daffodil/docs-compiler';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  trees: [
    daffDocsTree({
      path: '/docs/packages',
      sources: [daffDocsPackages({ source: ['libs/*', '!libs/design']})],
    }),
  ],
});
```

## Pages

With the source above, these files become pages:

| File                                                                         | Page                                   |
| ---------------------------------------------------------------------------- | -------------------------------------- |
| The `README.md` of a package, its overview page: `libs/cart/README.md`       | `/docs/packages/cart`                  |
| Any other `README.md` in a package: `libs/cart/driver/federated/README.md`   | `/docs/packages/cart/driver/federated` |
| Markdown in the `guides/` folder of a package: `libs/cart/guides/drivers.md` | `/docs/packages/cart/drivers`          |

As in the markdown builder, `src/`, `docs/`, and `guides/` are left out of the URL.

The URL of a package comes from the `name` in its `package.json` with the scope removed, and not from its folder:

| Folder                | `name` in `package.json`  | URL of the package             |
| --------------------- | ------------------------- | ------------------------------ |
| `libs/cart`           | `@daffodil/cart`          | `/docs/packages/cart`          |
| `tools/eslint/config` | `@daffodil/eslint-config` | `/docs/packages/eslint-config` |

A folder without a `package.json` gets the name of the folder in its URL. If two packages of a source would get the same URL, such as `@acme/cart` and `@daffodil/cart`, the build fails.

The navigation index of the tree, `docs/packages/index.json`, lists the packages, each with the path of its first page. The pages of a package are listed in an index of its own, such as `docs/packages/cart/index.json`, so that a site can show one package at a time without loading the pages of every other package. To order the pages of a package, refer to [Navigation order](#navigation-order).

The overview page of a package gets the `description` of the package's `package.json` as its [description](/libs/docs-compiler/guides/builders/markdown.md#front-matter), shortened to the sentences that fit in 160 characters, unless its `README.md` sets one in its front matter. Every other page of a package gets its first paragraph, like the pages of the markdown builder.

The search entry of a page names its package by the name of its `package.json`, such as `@daffodil/cart`.

For links, code blocks, alerts, and the rest of the markdown, refer to [What you can write](/libs/docs-compiler/guides/builders/markdown.md#what-you-can-write).

## Navigation order

To order the items of a package in its navigation index, add an `index.json` file to its `guides/` folder. For example, with these files:

```
libs/cart/
├── README.md
├── driver/
│   └── federated/
│       └── README.md
└── guides/
    ├── index.json
    ├── drivers.md
    └── usage.md
```

`libs/cart/guides/index.json` lists every item of the package, or the build fails. The `README.md` of the package is `""`, a guide is its file name without the extension, and a folder is its name:

```json
["", "usage", "drivers", "driver"]
```

The navigation index of the package then has this order:

1. Overview, which is the `README.md`
2. Usage
3. Drivers
4. Driver
   1. Federated

A folder in `guides/` can have an `index.json` of its own, which lists the items of that folder.

## Options

| Option                                                       | Type                   | Default  | Description                                     |
| ------------------------------------------------------------ | ---------------------- | -------- | ----------------------------------------------- |
| [`source`](/libs/docs-compiler/guides/docs-config.md#source) | `string` or `string[]` | Required | Globs of the package folders, such as `libs/*`. |

The tree of the source gives it its [`path`](/libs/docs-compiler/guides/docs-config.md#path) and [`title`](/libs/docs-compiler/guides/docs-config.md#title).
