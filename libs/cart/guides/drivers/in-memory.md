---
description: Develop and test the cart of your Angular storefront without a platform, with the @daffodil/cart in-memory driver.
---

# In-memory

The `@daffodil/cart` in-memory driver is for rapid development without the need to set up a platform-specific backend. It mocks the management of a cart and operates like a functional backend.

## Overview

- It keeps its carts in memory until the page is refreshed.
- It takes the products of cart items from the `@daffodil/product` in-memory driver.
- It is intended for development and testing. Don't use it in production.

## Usage

To set up the driver, add `provideDaffCartInMemoryDriver` to the providers of your app config, after the in-memory driver of `@daffodil/product`:

```ts
import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';

import { provideDaffCartInMemoryDriver } from '@daffodil/cart/driver/in-memory';
import { provideDaffInMemoryDriver } from '@daffodil/driver/in-memory';
import { provideDaffProductInMemoryDriver } from '@daffodil/product/driver/in-memory';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideDaffInMemoryDriver(),
    provideDaffProductInMemoryDriver(),
    provideDaffCartInMemoryDriver(),
  ],
};
```

> [!NOTE]
> Only set up one `@daffodil/cart` driver at a time.

## Cart transforms

Cart transforms are for extensions of the cart. You don't need one to use the driver.

An extension adds fields to the cart that `@daffodil/cart` does not have, and the driver of a platform fills them in. The in-memory driver knows nothing about those fields, so the extension provides a cart transform that adds them to the in-memory carts. This applies to a package that extends the cart and to an app that adds its own fields.

The backend runs every cart transform, in the order that they are provided, on each cart that it returns.

The following example is an extension that adds the number of items to every cart.

```ts
import { ApplicationConfig } from '@angular/core';

import { DaffCart } from '@daffodil/cart';
import {
  provideDaffCartInMemoryCartTransforms,
  provideDaffCartInMemoryDriver,
} from '@daffodil/cart/driver/in-memory';

export const appConfig: ApplicationConfig = {
  providers: [
    provideDaffCartInMemoryDriver(),
    ...provideDaffCartInMemoryCartTransforms(
      (cart: DaffCart) => ({
        ...cart,
        extra_attributes: {
          ...cart.extra_attributes,
          numberOfCartItems: cart.items.length,
        },
      }),
    ),
  ],
};
```

A transform also gets the request as its second argument. If a transform needs to inject something, provide a factory for it with `provideDaffCartInMemoryCartTransformFactories`.
