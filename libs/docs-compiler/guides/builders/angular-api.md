---
description: Build API docs for an Angular library of services, directives, and pipes with the Angular API builder of the Daffodil docs compiler.
---

# Angular API builder

`@daffodil/docs-compiler/angular-api` builds API docs like the [TypeScript API builder](/libs/docs-compiler/guides/builders/typescript-api.md), with roles for Angular. Use it for libraries of services, directives, and other capabilities. For a library with a page per component, use the [Angular components builder](/libs/docs-compiler/guides/builders/angular-components.md).

## Example

Create a source of this builder with `daffDocsAngularApi`:

```ts
import {
  daffDocsAngularApi,
  daffDocsTree,
  defineDocsConfig,
} from '@daffodil/docs-compiler';

export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  trees: [
    daffDocsTree({
      path: '/docs/api',
      title: 'API',
      sources: [daffDocsAngularApi({ source: 'libs/*' })],
    }),
  ],
});
```

## Roles

| Role        | Symbols                                                       |
| ----------- | ------------------------------------------------------------- |
| `component` | Classes with `@Component`                                     |
| `directive` | Classes with `@Directive`                                     |
| `pipe`      | Classes with `@Pipe`                                          |
| `module`    | Classes with `@NgModule`                                      |
| `guard`     | Classes with `@Injectable` and a name that ends in `Guard`    |
| `resolver`  | Classes with `@Injectable` and a name that ends in `Resolver` |
| `service`   | Other classes with `@Injectable`                              |
| `token`     | Constants that are an `InjectionToken`                        |
| `provider`  | Functions with a name that starts with `provide`              |

Other symbols have the [roles of TypeScript](/libs/docs-compiler/guides/builders/typescript-api.md#roles).

## Options

| Option                                                       | Type                   | Default  | Description                                                                                                                                                            |
| ------------------------------------------------------------ | ---------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`source`](/libs/docs-compiler/guides/docs-config.md#source) | `string` or `string[]` | Required | Globs of the package folders, such as `libs/*`. They must all be in one folder.                                                                                        |
| `exclude`                                                    | `string[]`             | None     | Globs of the folders of entry points that get no API docs, relative to `root`, such as `libs/driver/shopify/types`. They must be in the folder of the package folders. |

The tree of the source gives it its [`path`](/libs/docs-compiler/guides/docs-config.md#path) and [`title`](/libs/docs-compiler/guides/docs-config.md#title).
