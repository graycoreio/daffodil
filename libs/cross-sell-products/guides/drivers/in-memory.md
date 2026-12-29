---
description: Develop and test the cross-sell products of a cart in your Angular storefront without a platform, with the @daffodil/cross-sell-products in-memory driver.
---

# In-memory

The in-memory driver adds fake cross-sell products to the carts of the `@daffodil/cart` in-memory driver, so you can develop without a platform. Each cart gets up to three products of the `@daffodil/product` in-memory driver that are not in the cart. Don't use it in production.

## Usage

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
