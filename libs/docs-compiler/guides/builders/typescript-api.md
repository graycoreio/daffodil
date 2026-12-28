---
description: Build API docs from the JSDoc of TypeScript packages with the TypeScript API builder of the Daffodil docs compiler.
---

# TypeScript API builder

`@daffodil/docs-compiler/typescript-api` builds API docs from the JSDoc of the TypeScript packages that `source` matches.

## Example

Create a source of this builder with `daffDocsTypeScriptApi`:

```ts
import {
  daffDocsTree,
  daffDocsTypeScriptApi,
  defineDocsConfig,
} from '@daffodil/docs-compiler';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  trees: [
    daffDocsTree({
      path: '/docs/api',
      title: 'API',
      sources: [daffDocsTypeScriptApi({ source: 'libs/*' })],
    }),
  ],
});
```

With this source, an export `Cart` of `libs/cart/src/index.ts` is the page `/docs/api/cart/Cart`.

## What it does

- Every `src/index.ts` in a package folder is an entry point. Private packages are skipped.
- Each export gets a page at the path of its tree, and `index.json` in the tree's folder lists the packages. The exports of a package are ordered by role, such as components, then services, then types.
- Imports of the other packages in the same npm scope are read from their sources in that folder.
- Symbols in inline code and `ts` code blocks of every source link to their API pages.

The API docs of every source are read together, so the docs of one source can link to the symbols of another, in any tree. The API sources run before the `angular-components` sources.

## Roles

Each API doc has a role, which a site uses to group and label it. This builder uses what the symbol is:

| Role        | Symbols                           |
| ----------- | --------------------------------- |
| `class`     | Classes                           |
| `function`  | Functions, also in a constant     |
| `interface` | Interfaces                        |
| `type`      | Type aliases                      |
| `enum`      | Enums                             |
| `constant`  | Constants that are not a function |

A `@role` tag in the JSDoc of a symbol sets its role, whatever the builder would give it.

## Options

| Option                                                       | Type                   | Default  | Description                                                                                                                                                            |
| ------------------------------------------------------------ | ---------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`source`](/libs/docs-compiler/guides/docs-config.md#source) | `string` or `string[]` | Required | Globs of the package folders, such as `libs/*`. They must all be in one folder.                                                                                        |
| `exclude`                                                    | `string[]`             | None     | Globs of the folders of entry points that get no API docs, relative to `root`, such as `libs/driver/shopify/types`. They must be in the folder of the package folders. |

The tree of the source gives it its [`path`](/libs/docs-compiler/guides/docs-config.md#path) and [`title`](/libs/docs-compiler/guides/docs-config.md#title).

## Add a role

The roles of a source come from its builder. To add roles, make a builder with `daffDocsApiBuilder`. Its roles are tried in order, before those of TypeScript, and a symbol gets the role of the first one that matches it:

```ts
import {
  daffDocsAngularApiRoles,
  daffDocsApiBuilder,
} from '@daffodil/docs-compiler';
import { DaffDocsApiType } from '@daffodil/docs-compiler/contract';

export const acmeApiBuilder = daffDocsApiBuilder('acme-api', [
  {
    role: 'validator',
    matches: (symbol) => symbol.docType === DaffDocsApiType.CLASS && symbol.name.endsWith('Validator'),
  },
  // keep the roles of Angular, after your own
  ...daffDocsAngularApiRoles,
]);
```

| Key       | Description                                                                                                                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `role`    | The role that is written on the doc.                                                                                                                                                            |
| `matches` | Whether a symbol has the role. Without it, only symbols with the role in their `@role` tag have it.                                                                                             |
| `fields`  | Which fields are written: `type`, `class`, `service`, `directive`, `function`, or `constant`. Without it, they follow from what the symbol is. `service` and `directive` only apply to classes. |

Give the builder to a source with `daffDocsSource`:

<!-- eslint-skip -->
```ts
import { daffDocsSource } from '@daffodil/docs-compiler';

daffDocsSource(acmeApiBuilder, { source: 'libs/*' }),
```
