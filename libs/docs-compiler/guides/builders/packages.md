# Packages builder

`@daffodil/docs-compiler/packages` builds the docs of packages. It works like the [markdown builder](/libs/docs-compiler/guides/builders/markdown.md), for many package folders at once.

## Example

```ts
sections: [
  { builder: '@daffodil/docs-compiler/packages', source: ['libs/*', '!libs/design'], path: '/docs/packages', kind: 'PACKAGE' },
],
```

## Pages

With the section above, these files become pages:

| File                                                                         | Page                                   |
| ---------------------------------------------------------------------------- | -------------------------------------- |
| The `README.md` of a package, its overview page: `libs/cart/README.md`       | `/docs/packages/cart`                  |
| Any other `README.md` in a package: `libs/cart/driver/federated/README.md`   | `/docs/packages/cart/driver/federated` |
| Markdown in the `guides/` folder of a package: `libs/cart/guides/drivers.md` | `/docs/packages/cart/drivers`          |

As in the markdown builder, `src/`, `docs/`, and `guides/` are left out of the URL.

All packages share one navigation index. To order it, refer to [Navigation order](#navigation-order).

The search entry of a page names its package: the scope of the `package.json` name followed by the folder name, such as `@daffodil/cart`.

For links, code blocks, alerts, and the rest of the markdown, refer to [What you can write](/libs/docs-compiler/guides/builders/markdown.md#what-you-can-write).

## Navigation order

To order the items of a package in the navigation index, add an `index.json` file to its `guides/` folder. For example, with these files:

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

The navigation index then has this order in the package:

1. Overview, which is the `README.md`
2. Usage
3. Drivers
4. Driver
   1. Federated

A folder in `guides/` can have an `index.json` of its own, which lists the items of that folder.

## Options

| Option                                                       | Type                                                     | Default                                 | Description                                                                                                   |
| ------------------------------------------------------------ | -------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [`source`](/libs/docs-compiler/guides/docs-config.md#source) | `string` or `string[]`                                   | Required                                | Globs of the package folders, such as `libs/*`.                                                               |
| [`path`](/libs/docs-compiler/guides/docs-config.md#path)     | `string`                                                 | Required                                | The URL path of the section.                                                                                  |
| [`title`](/libs/docs-compiler/guides/docs-config.md#title)   | `string`                                                 | The last segment of `path`, capitalized | The label of the section's breadcrumb.                                                                        |
| `kind`                                                       | `API`, `COMPONENT`, `EXPLANATION`, `GUIDE`, or `PACKAGE` | None                                    | What the pages are. It is written on every page and search entry, so that a site can tell its sections apart. |
