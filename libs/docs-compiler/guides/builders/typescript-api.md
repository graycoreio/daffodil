# TypeScript API builder

`@daffodil/docs-compiler/typescript-api` builds API docs from the JSDoc of the TypeScript packages that `source` matches.

## Example

```ts
sections: [
  { builder: '@daffodil/docs-compiler/typescript-api', source: 'libs/*', path: '/docs/api', title: 'API' },
],
```

With this section, an export `Cart` of `libs/cart/src/index.ts` is the page `/docs/api/cart/Cart`.

## What it does

- Every `src/index.ts` in a package folder is an entry point. Private packages are skipped.
- Each export gets a page at the section's path, and `index.json` in the section's folder lists the packages. The exports of a package are ordered by role, such as components, then services, then types.
- Imports of the other packages in the same npm scope are read from their sources in that folder.
- Symbols in inline code and `ts` code blocks of every section link to their API pages.

The API docs of every section are read together, so the docs of one section can link to the symbols of another. The API sections run before the `angular-components` sections.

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

| Option                                                       | Type                    | Default                                 | Description                                                                     |
| ------------------------------------------------------------ | ----------------------- | --------------------------------------- | ------------------------------------------------------------------------------- |
| [`source`](/libs/docs-compiler/guides/docs-config.md#source) | `string` or `string[]`  | Required                                | Globs of the package folders, such as `libs/*`. They must all be in one folder. |
| [`path`](/libs/docs-compiler/guides/docs-config.md#path)     | `string`                | Required                                | The URL path of the section.                                                    |
| [`title`](/libs/docs-compiler/guides/docs-config.md#title)   | `string`                | The last segment of `path`, capitalized | The label of the section's breadcrumb.                                          |
| [`roles`](#add-a-role)                                       | `DaffDocsApiRoleRule[]` | None                                    | Roles of your own, tried before those of the builder.                           |

### Add a role

Each entry has a `role` and a `matches` function. A symbol gets the role of the first entry that matches it, and your entries are tried before those of the builder:

```ts
import { DaffDocsApiType } from '@daffodil/docs-compiler/contract';

roles: [
  {
    role: 'validator',
    matches: (symbol) => symbol.docType === DaffDocsApiType.CLASS && symbol.name.endsWith('Validator'),
  },
],
```

| Key       | Description                                                                                                                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `role`    | The role that is written on the doc.                                                                                                                                                            |
| `matches` | Whether a symbol has the role. Without it, only symbols with the role in their `@role` tag have it.                                                                                             |
| `fields`  | Which fields are written: `type`, `class`, `service`, `directive`, `function`, or `constant`. Without it, they follow from what the symbol is. `service` and `directive` only apply to classes. |

To use the same roles in several sites, make a builder with them:

```ts
import { daffDocsApiBuilder } from '@daffodil/docs-compiler';

export default daffDocsApiBuilder('acme-api', [{ role: 'validator', matches: ({ name }) => name.endsWith('Validator') }]);
```
