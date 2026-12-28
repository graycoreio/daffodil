---
description: Set up a @daffodil/cart-store-credit driver to apply store credit to the cart of your Angular storefront with Magento or the in-memory driver.
---

# Drivers

`@daffodil/cart-store-credit` applies a customer's store credit to a cart through a driver. Choose the driver for your platform and set it up in your app config. Only set up one `@daffodil/cart-store-credit` driver at a time.

## In-memory

The in-memory driver applies fake store credit to the carts of the `@daffodil/cart` in-memory driver, so you can develop without a platform. Don't use it in production.

To set up the driver, add `provideDaffInMemoryDriver`, `provideDaffCartInMemoryDriver`, and `provideDaffCartStoreCreditInMemoryDriver` to the providers of your app config:

```ts
import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';

import { provideDaffCartInMemoryDriver } from '@daffodil/cart/driver/in-memory';
import { provideDaffCartStoreCreditInMemoryDriver } from '@daffodil/cart-store-credit/driver/in-memory';
import { provideDaffInMemoryDriver } from '@daffodil/driver/in-memory';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideDaffInMemoryDriver(),
    provideDaffCartInMemoryDriver(),
    provideDaffCartStoreCreditInMemoryDriver(),
  ],
};
```

## Magento

The Magento driver applies and removes store credit through Magento's GraphQL API. It also adds the applied store credit to the carts that the `@daffodil/cart` Magento driver loads.

> [!IMPORTANT]
> Store credit is a feature of Adobe Commerce. If your store runs Magento Open Source or Mage-OS, see [required Magento module](#required-magento-module).

To set up the driver, add `provideMagentoDriver`, `provideDaffCartMagentoDriver`, and `provideDaffCartStoreCreditMagentoDriver` to the providers of your app config:

```ts
import { ApplicationConfig } from '@angular/core';

import { provideDaffCartMagentoDriver } from '@daffodil/cart/driver/magento/auto';
import { provideDaffCartStoreCreditMagentoDriver } from '@daffodil/cart-store-credit/driver/magento/auto';
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMagentoDriver({ uri: 'https://www.example.com/graphql' }),
    provideDaffCartMagentoDriver(),
    provideDaffCartStoreCreditMagentoDriver(),
  ],
};
```

> [!NOTE]
> An import from `@daffodil/cart-store-credit/driver/magento/auto` only works when your build sets a Magento version. See [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers). Otherwise, import from a specific version, such as `@daffodil/cart-store-credit/driver/magento/2.4.7`.

### Required Magento module

The Magento driver uses these parts of the GraphQL schema of Adobe Commerce:

- the `applyStoreCreditToCart` mutation
- the `removeStoreCreditFromCart` mutation
- the `applied_store_credit` field of `Cart`

Adobe Commerce has them, so it needs no extra module. Magento Open Source and Mage-OS don't have them. If you use one of these, install a module that adds them to your store before you use the driver.

## Usage

Inject the driver with the `DaffCartStoreCreditDriver` token and call it directly. The following example applies the customer's store credit to a cart and removes it again.

```ts
import {
  Component,
  inject,
} from '@angular/core';
import { Observable } from 'rxjs';

import { DaffCartWithStoreCredit } from '@daffodil/cart-store-credit';
import {
  DaffCartStoreCreditDriver,
  DaffCartStoreCreditDriverInterface,
} from '@daffodil/cart-store-credit/driver';

@Component({
  selector: 'app-cart-store-credit',
  template: '',
})
export class CartStoreCreditComponent {
  private storeCreditDriver: DaffCartStoreCreditDriverInterface = inject(DaffCartStoreCreditDriver);

  // The returned cart has the applied amount in `appliedStoreCredit`.
  apply(cartId: string): Observable<DaffCartWithStoreCredit> {
    return this.storeCreditDriver.apply(cartId);
  }

  remove(cartId: string): Observable<DaffCartWithStoreCredit> {
    return this.storeCreditDriver.remove(cartId);
  }
}
```
