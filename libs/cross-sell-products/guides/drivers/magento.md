---
description: Load the cross-sell products of a cart from Magento, Mage-OS, or Adobe Commerce in your Angular storefront with @daffodil/cross-sell-products.
---

# Magento

The Magento driver adds the cross-sell products of each cart item to the cart queries of the `@daffodil/cart` Magento driver, so it makes no extra request. It reads the `crosssell_products` field of Magento's products, which Magento Open Source, Mage-OS, and Adobe Commerce all have. Your store needs no extra module.

A product only has cross-sell products if you assign them to it in the Magento admin.

The driver returns each cross-sell product once. A product that is a cross-sell of several cart items comes before one that is a cross-sell of fewer.

## Usage

To set up the driver, add `provideMagentoCrossSellProductsDriver` to the providers of your app config, after the Magento drivers of `@daffodil/product` and `@daffodil/cart`:

```ts
import { ApplicationConfig } from '@angular/core';

import { provideDaffCartMagentoDriver } from '@daffodil/cart/driver/magento/auto';
import { provideMagentoCrossSellProductsDriver } from '@daffodil/cross-sell-products/driver/magento/auto';
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';
import { provideDaffProductMagentoDriver } from '@daffodil/product/driver/magento/auto';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMagentoDriver({ uri: 'https://www.example.com/graphql' }),
    provideDaffProductMagentoDriver(),
    provideDaffCartMagentoDriver(),
    provideMagentoCrossSellProductsDriver(),
  ],
};
```

> [!NOTE]
> An import from `@daffodil/cross-sell-products/driver/magento/auto` only works when your build sets a Magento version. See [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers). Otherwise, import from a specific version, such as `@daffodil/cross-sell-products/driver/magento/2.4.7`.

The driver transforms each cross-sell product with the `@daffodil/product` Magento driver, so a cross-sell product has the same fields as a product in a product list.
