---
description: Generate TypeScript types from any GraphQL schema, from an endpoint or a schema file, with the generateTypes builder of @daffodil/driver.
---

# Schema types

The `generateTypes` builder of `@daffodil/driver` writes the TypeScript types of a GraphQL schema to a file. It works with any GraphQL schema. Use it to type the code that reads the responses of a GraphQL API, such as the queries of your own driver.

## Generate the types

1. In `angular.json`, add a `generateTypes` target to the `architect` section of your project. Replace the `schema` with the URL of your GraphQL endpoint. The `path` is from the root of your workspace:

   ```json
   "generateTypes": {
     "builder": "@daffodil/driver:generateTypes",
     "options": {
       "schema": "https://example.com/graphql",
       "path": "src/app/schema-types.ts",
       "typesPrefix": "Api"
     }
   }
   ```

2. Run the target. Replace `my-project` with your project's name:

   ```bash
   npx ng run my-project:generateTypes
   ```

3. Import the types in the code that reads the responses of the API. For a schema with a `Product` type:

   ```ts
   import type { ApiProduct } from './schema-types';

   export type ProductSummary = Pick<ApiProduct, 'sku' | 'name'>;
   ```

Commit the generated file. Run the target again when the schema changes.

## Generate the types from a schema file

The `schema` option also takes the path of a schema file, from the root of your workspace. Use a file if the machine that runs the builder can't reach the endpoint:

```json
"generateTypes": {
  "builder": "@daffodil/driver:generateTypes",
  "options": {
    "schema": "schema.graphql",
    "path": "src/app/schema-types.ts",
    "typesPrefix": "Api"
  }
}
```

## The generated types

- Each type of the schema becomes a TypeScript `interface`, with `typesPrefix` in front of its name. With the prefix `Api`, `Money` becomes `ApiMoney`.
- Each enum of the schema becomes a union of strings, not a TypeScript `enum`. The file only has types, so it adds nothing to the JavaScript of your storefront.
- Each object type has a required `__typename` with its name in the schema, such as `'Money'`. A GraphQL client such as Apollo adds `__typename` to every selection, so you can use it to tell the types of an interface or a union apart.

## Options

| Option        | Description                                                                          |
| ------------- | ------------------------------------------------------------------------------------ |
| `schema`      | The URL of a GraphQL endpoint, or the path of a schema file from the workspace root. |
| `path`        | The path of the file that gets the types, from the workspace root.                   |
| `typesPrefix` | The prefix of the name of each type. Defaults to no prefix.                          |

If either `schema` or `path` is empty, the builder does nothing and exits successfully.
