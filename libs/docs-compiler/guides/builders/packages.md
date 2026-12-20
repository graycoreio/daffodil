# Packages builder

`@daffodil/docs-compiler/packages` builds the docs of packages. It works like the [markdown builder](/libs/docs-compiler/guides/builders/markdown.md), for many package folders at once.

## Example

Create a source of this builder with `daffDocsPackages`:

```ts
import { daffDocsPackages, daffDocsTree, defineDocsConfig } from '@daffodil/docs-compiler';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  trees: [
    daffDocsTree({
      path: '/docs/packages',
      sources: [daffDocsPackages({ source: ['libs/*', '!libs/design'] })],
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

All packages share one navigation index. To order it, refer to [Navigation order](#navigation-order).

The search entry of a page names its package: the scope of the `package.json` name followed by the folder name, such as `@daffodil/cart`.

For links, code blocks, alerts, and the rest of the markdown, refer to [What you can write](/libs/docs-compiler/guides/builders/markdown.md#what-you-can-write).

## Install commands

To show how to install a package, use an `install` element. The compiler embeds what the page needs to show the commands in `installs`, and your site renders the element:

````markdown
<install>

```bash
npm install @daffodil/cart
```

</install>
````

The element shows the package of the page it's in. In the page of another package, or in a markdown source, name the package with the `package` attribute, such as `<install package="@daffodil/cart">`. The compiler writes that attribute on every element, so that your site knows which package each one shows. The code block inside is for sites that don't render the element, such as GitHub.

`installs` has the data of each package by name. The compiler reads it from the package's entry points, the folders with an `ng-package.json`:

- What an entry point needs is the packages that the code ng-packagr bundles into it imports, and what the entry points of other packages that it imports need.
- The main entry point is always installed.
- An entry point in `driver/` is a driver. The entry points of the versions of one platform, such as `driver/magento/2.4.7` and `driver/magento/auto`, are one driver, `magento`.
- Any other entry point is a feature, such as `state`.
- A `testing` entry point goes with the entry point that it tests.
- A feature or driver that needs no package that the main entry point and the peers it requires don't is left out.

Each package has the version range of the root `package.json`, and the peers that it requires. `daffDocsInstallCommands` from `@daffodil/docs-compiler/contract` turns the data into the commands of npm, pnpm, or Yarn, for the features and driver that a reader picks. npm and pnpm install the peers that a package requires, so their commands leave those out. Yarn installs no peers, so its commands name every package.

To start with features or a driver selected, list them in the `select` attribute, such as `select="state magento"`. The build fails when an element selects a feature or driver that its package doesn't have, or names a package that no packages or [angular-components](/libs/docs-compiler/guides/builders/angular-components.md) source reads.

The code block inside the element must hold the npm commands that the page shows first: the npm commands for the features and driver of `select`, with their version ranges. The build fails when it doesn't, and prints the commands to write. So when an entry point imports a new package, a peer becomes optional, or a version range changes, the build tells you which pages to update.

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

| Option                                                       | Type                   | Default  | Description                                     |
| ------------------------------------------------------------ | ---------------------- | -------- | ----------------------------------------------- |
| [`source`](/libs/docs-compiler/guides/docs-config.md#source) | `string` or `string[]` | Required | Globs of the package folders, such as `libs/*`. |

The tree of the source gives it its [`path`](/libs/docs-compiler/guides/docs-config.md#path) and [`title`](/libs/docs-compiler/guides/docs-config.md#title).
