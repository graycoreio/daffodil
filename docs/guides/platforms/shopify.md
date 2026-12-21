---
description: Connect an Angular storefront to your Shopify store through the Shopify Storefront API, then deploy it.
---

# Shopify

This tutorial connects a local Daffodil storefront to your [Shopify](https://www.shopify.com/) store through Shopify's [Storefront API](https://shopify.dev/docs/api/storefront).

## Supported features

See [driver compatibility](/docs/guides/platforms/driver-compatibility.md) for the packages that have Shopify drivers.

## Prerequisites

- The [prerequisites of Getting started](/docs/guides/getting-started.md#prerequisites).
- A Shopify store where you can install sales channels.

## Connect to your store

### Create a Daffodil store

Create an Angular project, and add Daffodil to it with the Shopify driver:

```bash
npx @angular/cli@22 new my-project --ssr --style=scss --routing=true
cd my-project
npx ng add @daffodil/commerce --is-new-project --driver=shopify
```

`ng add` adds the Shopify driver to `src/app/app.config.ts`, and points it at a public demo store:

```ts
import { provideShopifyDriver } from '@daffodil/driver/shopify';

provideShopifyDriver({
  accessToken: '4ca94720e739fa7c4eff519e5b1e64a4',
  domain: 'https://daffodil-demo-alpha.myshopify.com',
});
```

The following steps point it at your own store.

### Create an access token

The driver sends an access token with every request, from the browser and from the server. Use a public Storefront API access token, which Shopify designed for code that runs in the browser.

1. Install the [Headless channel](https://apps.shopify.com/headless) in your Shopify admin. You can also use a custom app. After you install the channel, your admin's settings list it under **Sales channels**.

   ![The Sales channels settings of a Shopify admin, with the Headless channel installed](/docs/guides/platforms/shopify/sales-channels.webp)

2. Open the Headless channel, and choose **Storefront** to create a storefront.

   ![The storefronts of the Headless channel, with the Storefront button that creates one](/docs/guides/platforms/shopify/storefronts.webp)

3. Open the storefront. Under **Manage API access**, choose **Manage** for the **Storefront API**.

   ![The Manage API access section of a storefront, with a Manage button for the Storefront API](/docs/guides/platforms/shopify/manage-api-access.webp)

4. Under **Storefront API permissions**, select only the permissions your storefront needs, such as reading products and collections. All the storefronts of the Headless channel share these permissions.

   ![The Storefront API permissions of the Headless channel, with the number of permissions selected in each group](/docs/guides/platforms/shopify/api-permissions.webp)

5. Under **Credentials**, copy the **Public access token**.

   ![The Credentials section of a storefront, with its public access token](/docs/guides/platforms/shopify/public-access-token.webp)

   > [!WARNING]
   > Never use an Admin API token, or a private Storefront API token, in the driver configuration. Anything in the browser bundle is public.

### Publish your products

The Storefront API only returns products and collections that are published to the sales channel that the token belongs to. In your Shopify admin, make the products and collections that the storefront shows available on the Headless channel.

The following example shows the **Manage publishing** dialog of a product, which lists each storefront of the Headless channel:

![The Manage publishing dialog of a product, with the product published to one storefront of the Headless channel](/docs/guides/platforms/shopify/manage-publishing.webp)

### Create the navigation menu

The Shopify navigation driver builds the storefront's navigation from the Shopify menu whose handle is `collections`.

1. In your Shopify admin, open **Content**, then **Menus**.

   ![The Menus page of a Shopify admin, with a Collections menu in the list](/docs/guides/platforms/shopify/menus.webp)

2. Create a menu with the handle `collections`.
3. Add the collections that the storefront's navigation shows.
4. Nest menu items to create submenus. The driver reads three levels by default.

The following example shows a menu with the handle `collections` and one nested menu item:

![A Collections menu in a Shopify admin, with the handle collections and a menu item nested under another](/docs/guides/platforms/shopify/collections-menu.webp)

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
