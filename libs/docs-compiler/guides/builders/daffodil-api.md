# Daffodil API builder

`@daffodil/docs-compiler/daffodil-api` builds API docs like the [Angular API builder](/libs/docs-compiler/guides/builders/angular-api.md), with roles for packages that follow Daffodil's conventions.

## Example

```ts
sections: [
  { builder: '@daffodil/docs-compiler/daffodil-api', source: ['libs/*', '!libs/design'], path: '/docs/api', title: 'API' },
],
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
| `type`          | Interfaces, type aliases, and enums                                                                          |
| `helper`        | Other functions and classes. The build warns about the classes, since they usually need a more specific role |

Other symbols have the [roles of Angular](/libs/docs-compiler/guides/builders/angular-api.md#roles).

## Options

| Option                                                                      | Type                    | Default                                 | Description                                                                     |
| --------------------------------------------------------------------------- | ----------------------- | --------------------------------------- | ------------------------------------------------------------------------------- |
| [`source`](/libs/docs-compiler/guides/docs-config.md#source)                | `string` or `string[]`  | Required                                | Globs of the package folders, such as `libs/*`. They must all be in one folder. |
| [`path`](/libs/docs-compiler/guides/docs-config.md#path)                    | `string`                | Required                                | The URL path of the section.                                                    |
| [`title`](/libs/docs-compiler/guides/docs-config.md#title)                  | `string`                | The last segment of `path`, capitalized | The label of the section's breadcrumb.                                          |
| [`roles`](/libs/docs-compiler/guides/builders/typescript-api.md#add-a-role) | `DaffDocsApiRoleRule[]` | None                                    | Roles of your own, tried before those of the builder.                           |
