---
description: Connect the cart of your Angular storefront to Magento, Mage-OS, or Adobe Commerce with the @daffodil/cart Magento driver.
---

# Magento

The `@daffodil/cart` Magento driver communicates with Magento through its GraphQL API.

## Usage

To set up the driver, add `provideDaffCartMagentoDriver` to the providers of your app config, after `provideMagentoDriver`:

```ts
import { ApplicationConfig } from '@angular/core';

import { provideDaffCartMagentoDriver } from '@daffodil/cart/driver/magento/auto';
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMagentoDriver({ uri: 'https://www.example.com/graphql' }),
    provideDaffCartMagentoDriver(),
  ],
};
```

> [!NOTE]
> Only set up one `@daffodil/cart` driver at a time.

## Required Magento module

The Magento driver reads the `customer_address_id` field of a cart address. Magento doesn't have this field. Install [`graycore/magento2-quote-graphql-aux`](https://github.com/graycoreio/magento2-quote-graphql-aux) in your store to add it:

```bash
composer require graycore/magento2-quote-graphql-aux
bin/magento module:enable Graycore_QuoteGraphQlAux
bin/magento setup:upgrade
```

## Fragment introspection

If your store adds types to Magento's GraphQL schema, give the Magento driver the possible types of your store. Refer to [possible types](/libs/driver/guides/magento.md#possible-types) in the Magento guide for more information.

## Extra cart fields

To request fields that the driver does not, see [extensible GraphQL fragments](/libs/cart/guides/extensions.md#extensible-graphql-fragments).
