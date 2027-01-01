---
description: Configure the driver that connects an Angular storefront to Magento or Mage-OS, with Varnish caching and query limits.
---

# Magento/MageOS

The `@daffodil/driver/magento` package configures the integration between your storefront and Magento 2/MageOS ecommerce platforms.

## Features

`@daffodil/driver/magento` provides fundamental configurations that other Daffodil packages use to interact with Magento-like platforms. Under the hood, this package configures the Apollo GraphQL client to query the Magento GraphQL API.

`provideMagentoDriver` comes from the entry point of a Magento version, such as `@daffodil/driver/magento/2.4.8`. Each of these entry points sets up the driver with the types of that version's GraphQL schema. The rest of the driver, such as `withOperationCache`, comes from `@daffodil/driver/magento`.

- GraphQl Caching via conversion of relevant requests to Varnish cacheable GET requests. See [caching](#caching).
  - Configurable by other supplemental packages like `@daffodil/product` via `provideDaffMagentoCacheableOperation`
- Predefined `TypePolicies` and `PossibleTypes` for Apollo's `InMemoryCache`.
- Platform-specific cache clearing services for app state management and security in events where the page must have all of its memory cleared via the `DaffDriverHttpClientCacheServiceInterface`

## Prerequisites

- Magento 2.4+ or MageOS instance
- GraphQL endpoint enabled
- CORS configured for cross-origin requests (if frontend and Magento are on different domains)

### A note on CORS

If the browser calls Magento on a different origin than the storefront, Magento must send CORS headers. See [configure CORS](/docs/guides/platforms/magento.md#configure-cors) in the Magento guide for the module, settings, and headers the driver needs.

In production, serve Magento's `/graphql` endpoint from the storefront's own origin instead, so the browser doesn't need CORS. See [serve Magento and the storefront from one domain](/docs/guides/platforms/magento.md#serve-magento-and-the-storefront-from-one-domain).

## Caching

> [!NOTE]
> The examples in this section import `provideMagentoDriver` from `@daffodil/driver/magento/auto`, which only works when your build sets a Magento version. See [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers). Otherwise, import it from a specific version, such as `@daffodil/driver/magento/2.4.8`.

The Magento driver works with three caches:

- **Magento's full-page cache.** Magento caches GraphQL responses in Varnish or Fastly, in front of PHP. The driver sends its requests in the form that this cache needs.
- **Apollo's in-memory cache.** The driver's GraphQL client keeps query results in memory, so repeating a query in the same page load doesn't send a request.
- **Transfer state.** With server-side rendering (SSR), the server can send its query results to the browser with the page, so the browser doesn't repeat them.

### Magento's full-page cache

Magento only caches GraphQL queries that arrive as `GET` requests. It never caches `POST` requests or mutations. Magento also decides which queries it can cache: queries for customer data, such as the cart, are never cached, even as `GET` requests.

Magento keeps a separate copy of each response for each store view, which it reads from the `Store` request header, for each currency, and for each value of the `X-Magento-Cache-Id` header.

#### Cacheable operations

By default, the driver sends GraphQL queries as `POST` requests. It sends a query as a `GET` request only if the query's operation name is registered as cacheable. The query and its variables then go in the URL's query string.

Daffodil packages register their own cacheable queries when you add their Magento drivers. For example, `provideDaffProductMagentoDriver()` registers the queries that load products. Queries for customer data, such as the cart, stay `POST` requests.

To make one of your own queries cacheable, register its operation name with the `withOperationCache` feature of `provideMagentoDriver`:

```ts
import { ApplicationConfig } from '@angular/core';

import { withOperationCache } from '@daffodil/driver/magento';
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMagentoDriver(
      { uri: 'https://www.example.com/graphql' },
      // The operation name, as in `query GetStoreLocations { ... }`.
      withOperationCache('GetStoreLocations'),
    ),
  ],
};
```

You can also register a name from any provider with `provideDaffMagentoCacheableOperation('GetStoreLocations')`, or several names with `provideManyDaffMagentoCacheableOperations`.

Only register queries that Magento can cache. A `GET` request puts the query in the URL, so very large queries can exceed a proxy's URL length limit.

#### The cache ID header

Magento sends an `X-Magento-Cache-Id` response header that identifies the customer's context, such as their customer group. The driver reads the header from each response, and sends the latest value back on later requests, so that Magento serves the cached copy for that context.

The driver keeps the value in memory. In the browser, it lasts until the page reloads. On the server, it lasts for one request.

#### What your setup needs

For these features to work:

- If the browser calls Magento on a different origin than the storefront, Magento's CORS settings must allow the `Store` and `X-Magento-Cache-Id` request headers and expose the `X-Magento-Cache-Id` response header.
- Every proxy between the storefront and Magento must forward `GET` query strings, the `Store` header, and the `X-Magento-Cache-Id` header in both directions.
- Send `/graphql` through Varnish, not directly to PHP.
- Don't cache `/graphql` in your own cache layer, such as a CDN in front of the storefront, or customers can see each other's data.

The [Magento](/docs/guides/platforms/magento.md) and [Mage-OS](/docs/guides/platforms/mage-os.md) platform guides show how to set these up.

### Apollo's in-memory cache

`provideMagentoDriver` creates an Apollo `InMemoryCache` with Magento's `possibleTypes` and the driver's `typePolicies`. The `possibleTypes` and `typePolicies` options of `DaffMagentoDriverConfig` replace these defaults instead of extending them. See [stores with a custom GraphQL schema](#stores-with-a-custom-graphql-schema) for how to generate your store's `possibleTypes`. Passing your own `typePolicies` drops the driver's policies, such as the ones for the cart and the customer.

Most queries use Apollo's default fetch policy, so Apollo answers a repeated query from memory. Drivers for data that changes as the customer acts, such as the cart, ask Magento every time.

When a customer logs out, or their session expires, the cached data no longer belongs to them. If you use `@daffodil/auth/state`, it then calls `DaffDriverHttpClientCacheMagentoService`, which clears the cache by reloading the page in the browser.

### Transfer state

With SSR, the server runs the same queries as the browser. Angular's HTTP transfer cache only reuses a server response in the browser for `GET` requests, and only when both called the same URL. If the server calls Magento on a different URL, for example an internal one, add the `withDaffDriverMagentoTransferState` feature. It sends the server's Apollo cache to the browser with the page:

```ts
import {
  ApplicationConfig,
  makeStateKey,
} from '@angular/core';

import { withDaffDriverMagentoTransferState } from '@daffodil/driver/magento';
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMagentoDriver(
      { uri: 'https://www.example.com/graphql' },
      withDaffDriverMagentoTransferState(makeStateKey('magento-apollo-state')),
    ),
  ],
};
```

### Storefront page caches

Magento purges its full-page cache when catalog data changes. It doesn't purge pages that your storefront or its CDN caches. See [keep cached pages fresh](/docs/guides/deployment/caching.md#keep-cached-pages-fresh).

## Possible types

`provideMagentoDriver` gives Apollo the possible types of its Magento version: the object types that each interface and union of the schema can resolve to. Apollo uses them to match fragments.

If your store adds a type that implements an interface or belongs to a union, such as a new product type, the driver doesn't know it. Apollo then drops the fields of the fragment from objects of that type when it reads them from its cache. To fix this, give the driver the possible types of your store:

1. Generate the possible types of your store's GraphQL schema. See [fragment introspection](/libs/driver/guides/fragment-introspection.md).

2. In `src/app/app.config.ts`, pass them to `provideMagentoDriver` as the `possibleTypes` of `DaffMagentoDriverConfig`:

   ```ts
   import { ApplicationConfig } from '@angular/core';

   import { provideMagentoDriver } from '@daffodil/driver/magento/2.4.8';

   import { possibleTypes } from './possible-types.json';

   export const appConfig: ApplicationConfig = {
     providers: [
       provideMagentoDriver({
         uri: 'https://www.example.com/graphql',
         possibleTypes,
       }),
     ],
   };
   ```

The possible types that you pass replace the ones of the driver, so generate them from the store that your storefront connects to.

> [!WARNING]
> The generated file only lists the types that your store had when you generated it. Generate it again each time you install a module or upgrade your store. If you don't, Apollo drops the fields of the new types.

## Stores with a custom GraphQL schema

Daffodil's drivers are built against the GraphQL schema of a Magento version without customizations. Modules and custom code change your store's schema, and the driver doesn't know about those changes.

`@daffodil/driver` has two builders that you can use to read your store's schema and generate what the driver is missing:

- [`@daffodil/driver:generateFragmentTypes`](/libs/driver/guides/fragment-introspection.md)
- [`@daffodil/driver:generateTypes`](/libs/driver/guides/schema-types.md)

Both run [GraphQL Code Generator](https://the-guild.dev/graphql/codegen).

### Generate the types

To type the fields and queries that your store adds, generate the TypeScript types of your store's schema.

1. In `angular.json`, add a `generateTypes` target to the `architect` section of your project. The `path` is from the root of your workspace:

   ```json
   "generateTypes": {
     "builder": "@daffodil/driver:generateTypes",
     "options": {
       "schema": "http://localhost:8000/graphql",
       "path": "src/app/magento-types.ts",
       "typesPrefix": "Magento"
     }
   }
   ```

2. Run the target:

   ```bash
   npx ng run my-project:generateTypes
   ```

3. Import the types in the code that reads your store's fields:

   ```ts
   import type { MagentoProductInterface } from './magento-types';

   export type ProductWarranty = Pick<MagentoProductInterface, 'sku' | 'name'>;
   ```

### Use your types in the drivers

The generated file types your own code. Daffodil's drivers keep the types of the Magento version without customizations, so a transform of a driver can't read a field that your store adds.

To type the drivers against your store's schema, point the entry point that they import their types from, `@daffodil/platform-types-magento/auto`, at the generated file. In your `tsconfig.json`, add it to `paths`:

```json
{
  "compilerOptions": {
    "paths": {
      "@daffodil/platform-types-magento/auto": ["./src/app/magento-types.ts"]
    }
  }
}
```

The generated file replaces every type of the entry point, for every driver. Import from `auto` in your own code as well, and a transform can read your field. For example, with a module that adds `gift_note` to the cart:

```ts
import { gql } from 'graphql-tag';

import { DaffCart } from '@daffodil/cart';
import {
  provideDaffCartMagentoCartTransforms,
  provideDaffCartMagentoExtraCartFragments,
} from '@daffodil/cart/driver/magento/auto';
import type { MagentoCart } from '@daffodil/platform-types-magento/auto';

const giftNoteFragment = gql`
  fragment GiftNote on Cart {
    gift_note
  }
`;

export const provideGiftNote = () => [
  provideDaffCartMagentoExtraCartFragments(giftNoteFragment),
  provideDaffCartMagentoCartTransforms(
    (daffCart: DaffCart, magentoCart: MagentoCart) => ({
      ...daffCart,
      giftNote: magentoCart.gift_note,
    }),
  ),
];
```

Keep `typesPrefix` set to `Magento`, because the drivers import the types by those names. The drivers are now typed against the file and no longer against the platform version in [`drivers`](/docs/guides/essentials/drivers.md#builders), so generate the file again each time you upgrade your store.

Currently, the Magento drivers of `@daffodil/cart`, `@daffodil/cart-customer`, `@daffodil/cart-store-credit`, `@daffodil/cross-sell-products`, and `@daffodil/external-router` read their types from this entry point. The other Magento drivers still have their own types, and the `paths` entry doesn't change them.

## GraphQL query limits

Magento rejects GraphQL queries that exceed a complexity of 300 or a depth of 20. The queries that Daffodil's drivers send by default stay within these limits, so you don't need to change Magento's configuration. If you extend the drivers' queries with your own fields, keep them within the same limits.

## Common issues

### GraphQL endpoint not available

If you receive errors about GraphQL not being available, ensure that:

- Your Magento instance has GraphQL enabled
- The `/graphql` endpoint is accessible
- Your store is running an Adobe-supported Magento version
- If the browser calls Magento on a different origin, Magento's CORS settings allow your storefront's origin. See [configure CORS](/docs/guides/platforms/magento.md#configure-cors).
