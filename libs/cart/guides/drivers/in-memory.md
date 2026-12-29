---
description: Develop and test the cart of your Angular storefront without a platform, with the @daffodil/cart in-memory driver.
---

# In-memory

The `@daffodil/cart` in-memory driver is for rapid development without the need to set up a platform-specific backend. It mocks the management of a cart and operates like a functional backend.

## Overview

- It uses `angular-in-memory-web-api` under the hood.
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

To add fields to the carts that the driver returns, as the driver of your platform would, provide a cart transform. The backend runs every cart transform, in the order that they are provided, on each cart that it returns.

The following example adds the number of items to every cart.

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
