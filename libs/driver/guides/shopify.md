---
description: Configure the GraphQL client that connects an Angular storefront to the Shopify Storefront API, and cache its queries.
---

# Shopify

`@daffodil/driver/shopify` sets up the GraphQL client that the Daffodil Shopify drivers use to query Shopify's [Storefront API](https://shopify.dev/docs/api/storefront). To connect a storefront to Shopify, see the [Shopify platform guide](/docs/guides/platforms/shopify.md).

## Caching

Shopify caches the Storefront API on its side, and there is nothing to configure there. The driver sends every query as a `POST` request straight to Shopify, from the browser or from your storefront's server. Requests from the browser never touch your storefront's domain, so a CDN in front of your storefront doesn't see them.

That leaves three things you control.

### Repeated queries

`provideShopifyDriver` creates an Apollo `InMemoryCache` with no extra configuration. If the same query runs twice in one page load, Apollo answers the second one from memory. The cache is empty again after a reload.

### Server-side rendering

With server-side rendering (SSR), the browser runs every query again after the page loads, even though the server already ran them. Angular's HTTP transfer cache can pass the server's responses to the browser, but it skips `POST` requests unless you include them:

```ts
import { ApplicationConfig } from '@angular/core';
import {
  provideClientHydration,
  withHttpTransferCacheOptions,
} from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideClientHydration(
      withHttpTransferCacheOptions({ includePostRequests: true }),
    ),
  ],
};
```

### Cached pages

If you cache your server-rendered pages, keep their lifetimes short. Shopify doesn't purge your cache when a product changes. The deployment guide covers how to [keep cached pages fresh](/docs/guides/deployment/caching.md#keep-cached-pages-fresh).
