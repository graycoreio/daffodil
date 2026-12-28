---
description: Build API docs for packages that follow Daffodil's conventions with the Daffodil API builder of the docs compiler.
---

# Daffodil API builder

`@daffodil/docs-compiler/daffodil-api` builds API docs like the [Angular API builder](/libs/docs-compiler/guides/builders/angular-api.md), with roles for packages that follow Daffodil's conventions.

## Example

Create a source of this builder with `daffDocsDaffodilApi`:

```ts
import {
  daffDocsDaffodilApi,
  daffDocsTree,
  defineDocsConfig,
} from '@daffodil/docs-compiler';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  trees: [
    daffDocsTree({
      path: '/docs/api',
      title: 'API',
      sources: [daffDocsDaffodilApi({ source: ['libs/*', '!libs/design']})],
    }),
  ],
});
```

## Roles

| Role            | Symbols                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| `facade`        | Classes with `@Injectable` and a name that ends in `Facade`                                                  |
| `model-factory` | Classes with `@Injectable` and a name that ends in `Factory`                                                 |
| `error`         | Classes with a name that ends in `Error`, that extend `DaffInheritableError`, or that implement `DaffError`  |
| `action`        | Classes that implement `Action`                                                                              |
| `mock`          | Classes with a name that starts with `Mock`                                                                  |
| `reducer`       | Functions with a name that ends in `Reducer`                                                                 |
| `selector`      | Symbols with `@role selector`                                                                                |
| `operator`      | Symbols with `@role operator`                                                                                |
| `type`          | Interfaces and type aliases                                                                                  |
| `helper`        | Other functions and classes. The build warns about the classes, since they usually need a more specific role |

Other symbols have the [roles of Angular](/libs/docs-compiler/guides/builders/angular-api.md#roles).

## Options

| Option                                                       | Type                   | Default  | Description                                                                                                                                                            |
| ------------------------------------------------------------ | ---------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`source`](/libs/docs-compiler/guides/docs-config.md#source) | `string` or `string[]` | Required | Globs of the package folders, such as `libs/*`. They must all be in one folder.                                                                                        |
| `exclude`                                                    | `string[]`             | None     | Globs of the folders of entry points that get no API docs, relative to `root`, such as `libs/driver/shopify/types`. They must be in the folder of the package folders. |

The tree of the source gives it its [`path`](/libs/docs-compiler/guides/docs-config.md#path) and [`title`](/libs/docs-compiler/guides/docs-config.md#title).
