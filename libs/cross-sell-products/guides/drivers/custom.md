---
description: Write your own @daffodil/cross-sell-products driver to add cross-sell products to the cart of your Angular storefront from any source.
---

# Custom driver

Write a custom driver when your platform has no `@daffodil/cross-sell-products` driver, or when you want to choose the cross-sell products yourself.

## Overview

`@daffodil/cross-sell-products` has no driver interface to implement. A cross-sell products driver is a change to the cart driver, so that every cart that the cart driver returns has its cross-sell products in the `crossSells` field. A custom driver does two things:

1. It adds the `crossSells` field to the `DaffCart` type.
2. It sets `crossSells` on the carts that your cart driver returns.

> [!IMPORTANT]
> A custom driver is only supported when it can change the carts that your cart driver returns. The cart driver must have an extension point for that, or be a driver that you wrote. If your cart driver has neither, you cannot write a custom cross-sell products driver for it.

`@daffodil/cross-sell-products/state` reads the field from the cart, so the facade and the selector work with a custom driver as they do with a packaged one.

## Add the field to the cart type

Import `@daffodil/cross-sell-products/driver/declare` in the file that sets the field. The import adds the optional `crossSells` field to `DaffCart` in your whole app:

```ts
import '@daffodil/cross-sell-products/driver/declare';
```

## Set the field on the cart

How you set the field depends on your cart driver. These are the supported ways:

- If you wrote your own cart driver, set `crossSells` where the driver transforms the response of your platform into a `DaffCart`.
- If you use the Magento cart driver, provide a cart transform with `provideDaffCartMagentoCartTransformFactories`. To request more fields from Magento for it, provide a fragment with `provideDaffCartMagentoExtraCartFragmentFactories`.
- If you use the in-memory cart driver, provide a cart transform with `provideDaffCartInMemoryCartTransformFactories`. See [cart transforms](/libs/cart/guides/drivers/in-memory.md#cart-transforms).

A cart driver that is not in this list has no extension point for a custom driver. The testing cart driver of `@daffodil/cart/driver/testing` is one.

A cart transform returns the cart at once, so the cross-sell products must be available when it runs.

The following example is a custom driver for an app that uses the Magento cart driver and chooses the cross-sell products with its own service.

```ts
import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';

import { DaffCart } from '@daffodil/cart';
import { provideDaffCartMagentoCartTransformFactories } from '@daffodil/cart/driver/magento/auto';
import '@daffodil/cross-sell-products/driver/declare';

import { RecommendationService } from './recommendation.service';

export const provideCustomCrossSellProductsDriver = (): EnvironmentProviders => makeEnvironmentProviders([
  provideDaffCartMagentoCartTransformFactories(() => {
    const recommendations = inject(RecommendationService);

    return (cart: DaffCart): DaffCart => ({
      ...cart,
      crossSells: recommendations.getProductsFor(cart),
    });
  }),
]);
```

## Usage

Add the provider function of your driver to the providers of your app config, after the cart driver. Don't set up a packaged `@daffodil/cross-sell-products` driver with it.

```ts
import { ApplicationConfig } from '@angular/core';

import { provideDaffCartMagentoDriver } from '@daffodil/cart/driver/magento/auto';
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';

import { provideCustomCrossSellProductsDriver } from './custom-cross-sell-products-driver';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMagentoDriver({ uri: 'https://www.example.com/graphql' }),
    provideDaffCartMagentoDriver(),
    provideCustomCrossSellProductsDriver(),
  ],
};
```
