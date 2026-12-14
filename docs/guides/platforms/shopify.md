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

The driver sends an access token with every request, from the browser and from the server. Use a public Storefront API access token, which Shopify designed for code that runs in the browser.

1. Install the [Headless channel](https://apps.shopify.com/headless) in your Shopify admin, and create a storefront in it. You can also use a custom app.
2. Give the storefront only the Storefront API access scopes your storefront needs, such as reading products and collections.
3. Copy the storefront's public access token.

> [!WARNING]
> Never use an Admin API token, or a private Storefront API token, in the driver configuration. Anything in the browser bundle is public.

### Publish your products

The Storefront API only returns products and collections that are published to the sales channel that the token belongs to. In your Shopify admin, make the products and collections that the storefront shows available on the Headless channel.

### Create the navigation menu

The Shopify navigation driver builds the storefront's navigation from the Shopify menu whose handle is `collections`. In your Shopify admin's menu settings:

1. Create a menu with the handle `collections`.
2. Add the collections that the storefront's navigation shows.
3. Nest menu items to create submenus. The driver reads three levels by default.

### Point the driver at your store

The following example shows the Shopify providers in `src/app/app.config.ts`. Replace the demo store's domain and token with your own, and keep the other providers that `ng add` added:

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

| Option | Value |
| --- | --- |
| `domain` | Your store's `myshopify.com` domain, with the protocol and without a path. The driver adds the Storefront API path, `/api/2025-01/graphql.json`, which also sets the Storefront API version. |
| `accessToken` | The public access token from [create an access token](#create-an-access-token). |

Both options also accept a function that returns the value, for example to read it from your own configuration.

> [!NOTE]
> Shopify drivers aren't versioned, so you don't set a Shopify version in `angular.json`.

### Run your storefront

1. Start your storefront:

   ```bash
   npm start
   ```

2. Open `http://localhost:4200`, and check that:
   - The navigation shows the items of your `collections` menu.
   - Product pages show your store's products.

If products are missing, check that they're [published to the Headless channel](#publish-your-products).

## Deploy with Shopify

Shopify hosts the Storefront API, so you only deploy the storefront. Follow any of the [hosting guides](/docs/guides/deployment/overview.md#host-guides).

## Further reading

- [Shopify caching](/libs/driver/guides/shopify.md#caching): how the Shopify driver works with Shopify's cache.
- [Storefront caching](/docs/guides/deployment/caching.md): how to cache your storefront's pages.

## Get help

If you run into a problem that this tutorial doesn't cover, ask in the help channel on [Daffodil's Discord](https://discord.gg/BdaJVZ53sR).
