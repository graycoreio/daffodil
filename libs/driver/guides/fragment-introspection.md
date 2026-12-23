---
description: Generate the possible types of any GraphQL schema for Apollo Client with the generateFragmentTypes builder of @daffodil/driver.
---

# Fragment introspection

A GraphQL query can use a fragment on an interface or a union of the schema. To match such a fragment to an object, Apollo Client needs the possible types of the schema: the object types that each interface and union can resolve to. Without them, Apollo drops the fields of the fragment when it reads the object from its cache.

The `generateFragmentTypes` builder of `@daffodil/driver` fetches a GraphQL schema and writes its possible types to a file. It works with any GraphQL schema.

## Generate the possible types

1. In `angular.json`, add a `generateFragmentTypes` target to the `architect` section of your project. Replace the `url` with the URL of your GraphQL endpoint. The `path` is from the root of your workspace:

   ```json
   "generateFragmentTypes": {
     "builder": "@daffodil/driver:generateFragmentTypes",
     "options": {
       "url": "https://example.com/graphql",
       "path": "src/app/possible-types.json"
     }
   }
   ```

2. Run the target. Replace `my-project` with your project's name:

   ```bash
   npx ng run my-project:generateFragmentTypes
   ```

Commit the generated file. Run the target again when the schema changes.

> [!WARNING]
> If a local endpoint uses a self-signed certificate, the builder can't fetch the schema. You can run the target with `NODE_TLS_REJECT_UNAUTHORIZED=0` in front of the command. This is unsafe, so only use it for an endpoint that runs on your own machine.

## Use the possible types

The generated file has one `possibleTypes` object, in the format of the `possibleTypes` option of Apollo's `InMemoryCache`:

```ts
import { InMemoryCache } from '@apollo/client';

import { possibleTypes } from './possible-types.json';

export const cache = new InMemoryCache({ possibleTypes });
```

If the import fails with the TypeScript error `TS2732`, set `resolveJsonModule` to `true` in the `compilerOptions` of your `tsconfig.json`.

If you use Daffodil's Magento driver, the driver creates the cache for you. See [possible types](/libs/driver/guides/magento.md#possible-types) in the Magento guide.

## Turn the builder off for an environment

If either `url` or `path` is empty, the builder does nothing and exits successfully. Use this for environments that can't reach the endpoint, such as continuous integration (CI). Leave the options empty, and set them in a configuration:

```json
"generateFragmentTypes": {
  "builder": "@daffodil/driver:generateFragmentTypes",
  "options": {
    "url": "",
    "path": ""
  },
  "configurations": {
    "local": {
      "url": "https://example.com/graphql",
      "path": "src/app/possible-types.json"
    }
  }
}
```

Then pass the configuration when you run the target:

```bash
npx ng run my-project:generateFragmentTypes:local
```

## Options

| Option | Description                                                                 |
| ------ | --------------------------------------------------------------------------- |
| `url`  | The URL of the GraphQL endpoint.                                            |
| `path` | The path of the file that gets the possible types, from the workspace root. |
