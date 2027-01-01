---
description: Configure the driver that connects an Angular storefront to Magento or Mage-OS, with Varnish caching and query limits.
---

# Magento/MageOS

`@daffodil/driver/magento` sets up the connection between your storefront and a Magento 2 or Mage-OS store. The Magento drivers of the other Daffodil packages, such as `@daffodil/cart`, send their requests through it.

> [!NOTE]
> The examples in this guide import `provideMagentoDriver` from `@daffodil/driver/magento/auto`, which only works when your build sets a Magento version for [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers). Otherwise, import it from a specific version, such as `@daffodil/driver/magento/2.4.8`.

## Features

Under the hood, `@daffodil/driver/magento` configures the Apollo GraphQL client to query Magento's GraphQL API. It gives you:

- [Caching](#caching) in Varnish, by sending the queries that Magento can cache as `GET` requests.
- Reusable caching tools, like `withOperationCache` and `provideDaffMagentoCacheableOperation`, so that you can make your own queries cacheable.
- The `typePolicies` and `possibleTypes` that Apollo's `InMemoryCache` needs for Magento's schema.

`provideMagentoDriver` comes from the `auto` entry point, which resolves to the entry point of your Magento version, because each version's entry point sets up the driver with the types of that version's GraphQL schema:

```ts
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';
```

The rest of the driver, such as `withOperationCache`, comes from `@daffodil/driver/magento`:

```ts
import { withOperationCache } from '@daffodil/driver/magento';
```

## Prerequisites

- A Magento 2.4+ or Mage-OS store.
- The store's GraphQL endpoint, enabled and reachable from the storefront.
- [CORS](/docs/guides/platforms/magento.md#configure-cors), if the browser calls Magento on a different origin than the storefront.

## Caching

The Magento driver works with three caches:

| Cache                     | What it does                                                                                                                              |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Magento's full-page cache | Magento caches GraphQL responses in Varnish or Fastly, in front of PHP. The driver sends its requests in the form that this cache needs.  |
| Apollo's in-memory cache  | The driver's GraphQL client keeps query results in memory, so repeating a query in the same page load doesn't send a request.             |
| Transfer state            | With server-side rendering (SSR), the server can send its query results to the browser with the page, so the browser doesn't repeat them. |

### Magento's full-page cache

Magento [only caches GraphQL queries that arrive as `GET` requests](https://developer.adobe.com/commerce/webapi/graphql/usage/caching/). It never caches `POST` requests or mutations. Magento also decides which queries it can cache: queries for customer data, such as the cart, are never cached, even as `GET` requests.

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

Only register queries that Magento can cache.

> [!WARNING]
> A `GET` request puts the query and its variables in the URL, and as a result, a very large query can exceed a proxy's URL length limit. The proxy then rejects the request before it reaches Magento, usually with a `414 URI Too Long` or a `400 Bad Request` response.
>
> Many proxies, such as nginx and Varnish, limit a URL to about 8 KB by default, and URL encoding makes a query longer than its source. If one of your cacheable queries gets close to that limit, you can:
>
> - Request fewer fields, or split the query into smaller ones.
> - Raise the limit of every proxy between the browser and Magento.
> - Leave the query unregistered. It then stays a `POST` request, and Magento doesn't cache it.

#### What your setup needs

For these features to work:

- If the browser calls Magento on a different origin than the storefront, Magento's CORS settings must allow the `Store` and `X-Magento-Cache-Id` request headers and expose the `X-Magento-Cache-Id` response header.
- Every proxy between the storefront and Magento must forward `GET` query strings, the `Store` header, and the `X-Magento-Cache-Id` header in both directions.
- `/graphql` must go through Varnish, not directly to PHP.
- Your own cache layer, such as a CDN in front of the storefront, must **not cache `/graphql`**, or customers can see each other's data.

The [Magento](/docs/guides/platforms/magento.md) and [Mage-OS](/docs/guides/platforms/mage-os.md) platform guides show how to set these up.

### Apollo's in-memory cache

`provideMagentoDriver` creates an Apollo `InMemoryCache` with Magento's `possibleTypes` and the driver's `typePolicies`. The `possibleTypes` and `typePolicies` options of `DaffMagentoDriverConfig` **replace these defaults** instead of extending them. As a result, passing your own `typePolicies` drops the driver's policies, such as the ones for the cart and the customer, and your own `possibleTypes` have to be the full set of your store, which you can generate as shown in [possible types](#possible-types).

Most queries use Apollo's default fetch policy, so Apollo answers a repeated query from memory. Drivers for data that changes as the customer acts, such as the cart, ask Magento every time.

#### Clearing Apollo state on logout

When a customer logs out, or their session expires, the cached data no longer belongs to them. If you use `@daffodil/auth/state`, it then calls `DaffDriverHttpClientCacheMagentoService`, which clears the cache by reloading the page in the browser.

If you don't use `@daffodil/auth/state`, you need to do this yourself. Inject the service by its token, `DAFF_DRIVER_HTTP_CLIENT_CACHE_SERVICE`, and call `reset` once the customer is logged out:

```ts
import {
  Injectable,
  inject,
} from '@angular/core';

import { DAFF_DRIVER_HTTP_CLIENT_CACHE_SERVICE } from '@daffodil/driver';

@Injectable({ providedIn: 'root' })
export class LogoutService {
  private clientCache = inject(DAFF_DRIVER_HTTP_CLIENT_CACHE_SERVICE);

  logout(): void {
    // Log the customer out of your store first, so that the reload starts without their session.
    this.clientCache.reset();
  }
}
```

### Transfer state

With [SSR](/docs/guides/deployment/rendering.md), the server runs the same queries as the browser. Angular's [HTTP transfer cache](https://angular.dev/guide/ssr#caching-data-when-using-httpclient) only reuses a server response in the browser for `GET` requests, and only when both called the same URL. If the server calls Magento on a different URL, for example an internal one, add the `withDaffDriverMagentoTransferState` feature. It sends the server's Apollo cache to the browser with the page:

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

Magento purges its full-page cache when catalog data changes, but it doesn't purge the pages that your storefront or its CDN caches. The caching guide covers how to [keep cached pages fresh](/docs/guides/deployment/caching.md#keep-cached-pages-fresh).

## Possible types

`provideMagentoDriver` gives Apollo the possible types of its Magento version: the object types that each interface and union of the schema can resolve to. Apollo uses them to match fragments.

If your store adds a type that implements an interface or belongs to a union, such as a new product type, the driver doesn't know it. Apollo then drops the fields of the fragment from objects of that type when it reads them from its cache. To fix this, give the driver the possible types of your store:

1. Generate the possible types of your store's GraphQL schema with [fragment introspection](/libs/driver/guides/fragment-introspection.md).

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

Say your store has a module that adds a `gift_note` field to the cart, and you want to show the note in your storefront.

Daffodil's drivers are built against the GraphQL schema of a stock Magento store. Modules and custom code change your store's schema, and as such, the drivers don't ask Magento for `gift_note`, and they don't know its type. This section takes the field from your store's schema to your storefront, in two steps.

`@daffodil/driver` has two builders that you can use to read your store's schema and generate the types that the driver is missing:

| Builder                                                                                   | Generates                                   | Use it for                                                                        |
| ----------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------- |
| [`@daffodil/driver:generateFragmentTypes`](/libs/driver/guides/fragment-introspection.md) | The possible types of your store's schema   | The new types that your store adds, as shown in [possible types](#possible-types) |
| [`@daffodil/driver:generateTypes`](/libs/driver/guides/schema-types.md)                   | The TypeScript types of your store's schema | The new fields that your store adds, as shown below                               |

### Generate the types

First, generate the TypeScript types of your store's schema, so that TypeScript knows about `gift_note`.

1. In `angular.json`, add a `generateTypes` target to the `architect` section of your project. The `path` is from the root of your workspace. Keep `typesPrefix` set to `Magento`, because Daffodil's drivers import the types by those names:

   ```json
   "projects": {
     "my-project": {
       "architect": {
         "generateTypes": {
           "builder": "@daffodil/driver:generateTypes",
           "options": {
             "schema": "http://localhost:8000/graphql",
             "path": "src/app/magento-types.ts",
             "typesPrefix": "Magento"
           }
         }
       }
     }
   }
   ```

2. Run the target:

   ```bash
   npx ng run my-project:generateTypes
   ```

3. Import the types in the code that reads your store's fields. The generated `MagentoCart` now has `gift_note`:

   ```ts
   import type { MagentoCart } from './magento-types';

   export const hasGiftNote = (cart: MagentoCart): boolean => !!cart.gift_note;
   ```

### Replace the default types with your own

Next, get the field from Magento. To do so, you give the cart driver two things: a fragment, which adds `gift_note` to the driver's query, and a transform, which is a function that modifies the model that the driver builds from Magento's response:

```ts
import { gql } from 'apollo-angular';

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

Unfortunately, this doesn't build yet, even though your generated types have the field:

```text
error TS2339: Property 'gift_note' does not exist on type 'MagentoCart'.
```

The `MagentoCart` that the driver gives to your transform comes from `@daffodil/platform-types-magento/auto`, which has the types of a stock Magento store.

To fix this, tell TypeScript to read your generated file wherever a driver, or your own code, imports from `@daffodil/platform-types-magento/auto`. It takes one `paths` entry in your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "paths": {
      "@daffodil/platform-types-magento/auto": ["./src/app/magento-types.ts"]
    }
  }
}
```

> [!TIP]
> Once this entry is in place, you should never have to import from the generated file:
>
> ```ts
> import type { MagentoCart } from './magento-types';
> ```
>
> You can simply import the types from `@daffodil/platform-types-magento/auto` everywhere:
>
> ```ts
> import type { MagentoCart } from '@daffodil/platform-types-magento/auto';
> ```

With the entry in place, the code above builds, and `magentoCart.gift_note` has the type from your store's schema.

## Common issues

### GraphQL endpoint not available

If you receive errors about GraphQL not being available, check that:

- Your store has GraphQL enabled.
- The `/graphql` endpoint is reachable from where the request is sent.
- Your store runs a version of Magento that Adobe supports.
- Magento's [CORS settings](/docs/guides/platforms/magento.md#configure-cors) allow your storefront's origin, if the browser calls Magento on a different origin.

### GraphQL query limits

Magento rejects GraphQL queries that exceed a complexity of 300 or a depth of 20. The queries that Daffodil's drivers send by default stay within these limits, so you don't need to change Magento's configuration. If you extend the drivers' queries with your own fields, keep them within the same limits.
