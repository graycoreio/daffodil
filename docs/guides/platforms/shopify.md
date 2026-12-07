# Shopify

This tutorial connects a local Daffodil storefront to your [Shopify](https://www.shopify.com/) store through Shopify's [Storefront API](https://shopify.dev/docs/api/storefront).

## Supported features

See [driver compatibility](/docs/guides/platforms/driver-compatibility.md) for the packages that have Shopify drivers.

## Prerequisites

- A [working local Daffodil store](/docs/guides/getting-started.md). When `ng add @daffodil/commerce` asks which driver to use, choose **Shopify**.
- A Shopify store where you can install sales channels.

## Connect to your store

By default, `ng add` points the Shopify driver at a public demo store. The following steps point it at your own store.

### Create an access token

The driver sends an access token in the `X-Shopify-Storefront-Access-Token` header of every request, from the browser and from the server. Use a public Storefront API access token, which Shopify designed for code that runs in the browser.

1. Install the [Headless channel](https://apps.shopify.com/headless) in your Shopify admin, and create a storefront in it. You can also use a custom app.
2. Give the storefront only the Storefront API access scopes your storefront needs, such as reading products and collections.
3. Copy the storefront's public access token.

> [!WARNING]
> Never use an Admin API token, or a private Storefront API token, in the driver configuration. Anything in the browser bundle is public.

### Publish your products

The Storefront API only returns products and collections that are published to the sales channel that the token belongs to. In your Shopify admin, make the products and collections that the storefront shows available on the Headless channel.

### Create the navigation menu

The Shopify navigation driver builds the storefront's navigation from the Shopify menu whose handle is `collections`. In your Shopify admin's menu settings, create a menu with the handle `collections`, and add the collections the storefront's navigation shows. Nest menu items to create submenus. The driver reads three levels by default.

### Point the driver at your store

In `src/app/app.config.ts`, replace the demo store's domain and token with your own:

```ts
import { ApplicationConfig } from '@angular/core';

import { provideShopifyDriver } from '@daffodil/driver/shopify';
import { provideDaffExternalRouterShopifyDriver } from '@daffodil/external-router/driver/shopify';
import { provideDaffNavigationShopifyDriver } from '@daffodil/navigation/driver/shopify';
import { provideDaffProductShopifyDriver } from '@daffodil/product/driver/shopify';

export const appConfig: ApplicationConfig = {
  providers: [
    provideShopifyDriver({
      domain: 'https://your-store.myshopify.com',
      accessToken: 'your-public-storefront-access-token',
    }),
    provideDaffProductShopifyDriver(),
    provideDaffNavigationShopifyDriver(),
    provideDaffExternalRouterShopifyDriver(),
  ],
};
```

Keep the other providers that `ng add` added.

Set `domain` to your store's `myshopify.com` domain, with the protocol and without a path. The driver adds the Storefront API path, `/api/2025-01/graphql.json`, which also sets the Storefront API version. Shopify drivers aren't versioned, so you don't set a Shopify version in `angular.json`.

`provideShopifyDriver` creates the Apollo client that every Shopify driver uses. `domain` and `accessToken` also accept functions that return the value, for example to read it from your own configuration.

### Run your storefront

Start your storefront:

```bash
npm start
```

Open `http://localhost:4200`. The navigation shows the items of your `collections` menu, and product pages show your store's products. If products are missing, check that they're published to the Headless channel.

## Deploy with Shopify

Shopify hosts the Storefront API, so you only deploy the storefront. Follow any of the [hosting guides](/docs/guides/deployment/overview.md#host-guides).

## Further reading

- [Shopify Caching](/libs/driver/guides/shopify.md#caching): how the Shopify driver works with Shopify's cache.
- [Storefront Caching](/docs/guides/deployment/caching.md): how to cache your storefront's pages.

## Get help

If you run into a problem that this tutorial doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
