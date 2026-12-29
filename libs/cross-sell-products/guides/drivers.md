---
description: Set up a @daffodil/cross-sell-products driver to load the cross-sell products of a cart in your Angular storefront with Magento or the in-memory driver.
---

# Drivers

`@daffodil/cross-sell-products` loads the cross-sell products of a cart through a driver. Choose the driver for your platform and set it up in your app config. Only set up one `@daffodil/cross-sell-products` driver at a time.

## Overview

A cross-sell products driver has no service of its own. It extends the `@daffodil/cart` driver of the same platform, so that every cart that the cart driver returns has the cross-sell products of the cart in its `crossSells` field. Your app calls nothing extra. Whether the driver makes an extra request to the platform depends on the driver.

Each driver adds the `crossSells` field to the `DaffCart` type. In an app that does not import a cross-sell products driver, `DaffCart` has no `crossSells` field and reading it is a compile error.

If your app adds the cross-sell products to the cart itself, such as with its own driver, import `@daffodil/cross-sell-products/driver/declare` once to add the field to `DaffCart`:

```ts
import '@daffodil/cross-sell-products/driver/declare';
```

Each driver needs the `@daffodil/cart` and `@daffodil/product` drivers of the same platform. Set those up first.

## In-memory

The in-memory driver adds fake cross-sell products to the carts of the `@daffodil/cart` in-memory driver, so you can develop without a platform. Each cart gets up to three products of the `@daffodil/product` in-memory driver that are not in the cart. Don't use it in production.

To set up the driver, add `provideInMemoryCrossSellProductsDriver` to the providers of your app config, after the in-memory drivers of `@daffodil/product` and `@daffodil/cart`:

```ts
import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';

import { provideDaffCartInMemoryDriver } from '@daffodil/cart/driver/in-memory';
import { provideInMemoryCrossSellProductsDriver } from '@daffodil/cross-sell-products/driver/in-memory';
import { provideDaffInMemoryDriver } from '@daffodil/driver/in-memory';
import { provideDaffProductInMemoryDriver } from '@daffodil/product/driver/in-memory';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideDaffInMemoryDriver(),
    provideDaffProductInMemoryDriver(),
    provideDaffCartInMemoryDriver(),
    provideInMemoryCrossSellProductsDriver(),
  ],
};
```

## Magento

The Magento driver adds the cross-sell products of each cart item to the cart queries of the `@daffodil/cart` Magento driver, so it makes no extra request. It reads the `crosssell_products` field of Magento's products, which Magento Open Source, Mage-OS, and Adobe Commerce all have. Your store needs no extra module.

A product only has cross-sell products if you assign them to it in the Magento admin.

The driver returns each cross-sell product once. A product that is a cross-sell of several cart items comes before one that is a cross-sell of fewer.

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

## Usage

If you use `@daffodil/cross-sell-products/state`, read the cross-sell products from the facade. See the [state guide](/libs/cross-sell-products/guides/state.md).

If you call the `@daffodil/cart` driver directly, read the cross-sell products from the cart that it returns. The following example loads a cart and takes its cross-sell products.

```ts
import {
  inject,
  Injectable,
} from '@angular/core';
import {
  map,
  Observable,
} from 'rxjs';

import { DaffCartDriver } from '@daffodil/cart/driver';
import { DaffProduct } from '@daffodil/product';

@Injectable({ providedIn: 'root' })
export class CrossSellProductsService {
  private cartDriver = inject(DaffCartDriver);

  get(cartId: string): Observable<DaffProduct[]> {
    return this.cartDriver.get(cartId).pipe(map(({ response }) => response.crossSells ?? []));
  }
}
```
