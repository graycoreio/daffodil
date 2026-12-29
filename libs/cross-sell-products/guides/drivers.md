---
description: Set up a @daffodil/cross-sell-products driver to load the cross-sell products of a cart in your Angular storefront with Magento or the in-memory driver.
---

# Drivers

`@daffodil/cross-sell-products` loads the cross-sell products of a cart through a driver. Choose the driver for your platform and follow its guide to set it up.

| Driver                                                             | Use it for                                                     |
| ------------------------------------------------------------------ | -------------------------------------------------------------- |
| [In-memory](/libs/cross-sell-products/guides/drivers/in-memory.md) | Development and testing without a platform.                    |
| [Magento](/libs/cross-sell-products/guides/drivers/magento.md)     | Magento Open Source, Mage-OS, Adobe Commerce.                  |
| [Custom](/libs/cross-sell-products/guides/drivers/custom.md)       | A platform that has no driver, or your own choice of products. |

> [!NOTE]
> Only set up one `@daffodil/cross-sell-products` driver at a time.

## Overview

`@daffodil/cross-sell-products` has no driver interface. There is no cross-sell products driver for your app to inject or call. A driver extends the `@daffodil/cart` driver of the same platform, so that every cart that the cart driver returns has the cross-sell products of the cart in its `crossSells` field. A driver may still make its own request to the platform to get them.

Each driver adds the `crossSells` field to the `DaffCart` type.

> [!IMPORTANT]
> In an app that does not import a cross-sell products driver, `DaffCart` has no `crossSells` field and reading it is a compile error.

Each driver needs the `@daffodil/cart` and `@daffodil/product` drivers of the same platform. Set those up first.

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
