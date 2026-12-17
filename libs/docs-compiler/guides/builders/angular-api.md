# Angular API builder

`@daffodil/docs-compiler/angular-api` builds API docs like the [TypeScript API builder](/libs/docs-compiler/guides/builders/typescript-api.md), with roles for Angular. Use it for libraries of services, directives, and other capabilities. For a library with a page per component, use the [Angular components builder](/libs/docs-compiler/guides/builders/angular-components.md).

## Example

```ts
sections: [
  { builder: '@daffodil/docs-compiler/angular-api', source: 'libs/*', path: '/docs/api', title: 'API' },
],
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

| Option                                                                      | Type                    | Default                                 | Description                                                                     |
| --------------------------------------------------------------------------- | ----------------------- | --------------------------------------- | ------------------------------------------------------------------------------- |
| [`source`](/libs/docs-compiler/guides/docs-config.md#source)                | `string` or `string[]`  | Required                                | Globs of the package folders, such as `libs/*`. They must all be in one folder. |
| [`path`](/libs/docs-compiler/guides/docs-config.md#path)                    | `string`                | Required                                | The URL path of the section.                                                    |
| [`title`](/libs/docs-compiler/guides/docs-config.md#title)                  | `string`                | The last segment of `path`, capitalized | The label of the section's breadcrumb.                                          |
| [`roles`](/libs/docs-compiler/guides/builders/typescript-api.md#add-a-role) | `DaffDocsApiRoleRule[]` | None                                    | Roles of your own, tried before those of the builder.                           |
