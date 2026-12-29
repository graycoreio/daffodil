---
description: Set up a @daffodil/order driver to load the orders of your Angular storefront from Magento, or from the in-memory driver for development.
---

# Drivers

`@daffodil/order` loads orders from a platform through a driver. Choose the driver for your platform and set it up in your app config. Only set up one `@daffodil/order` driver at a time.

## In-memory

The in-memory driver returns fake orders, so you can develop without a platform. Don't use it in production.

To set up the driver, add `provideDaffInMemoryDriver` and `provideDaffOrderInMemoryDriver` to the providers of your app config:

```ts
import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';

import { provideDaffInMemoryDriver } from '@daffodil/driver/in-memory';
import { provideDaffOrderInMemoryDriver } from '@daffodil/order/driver/in-memory';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideDaffInMemoryDriver(),
    provideDaffOrderInMemoryDriver(),
  ],
};
```

## Magento

The Magento driver loads the orders that were placed with a guest cart from Magento's GraphQL API. It needs the ID of that cart for every request.

> [!IMPORTANT]
> The Magento driver only works if your store has the module in [required Magento module](#required-magento-module).

To set up the driver, add `provideMagentoDriver` and `provideDaffOrderMagentoDriver` to the providers of your app config:

```ts
import { ApplicationConfig } from '@angular/core';

import { provideMagentoDriver } from '@daffodil/driver/magento/auto';
import { provideDaffOrderMagentoDriver } from '@daffodil/order/driver/magento/auto';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMagentoDriver({ uri: 'https://www.example.com/graphql' }),
    provideDaffOrderMagentoDriver(),
  ],
};
```

> [!NOTE]
> An import from `@daffodil/order/driver/magento/auto` only works when your build sets a Magento version. See [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers). Otherwise, import from a specific version, such as `@daffodil/order/driver/magento/2.4.1`, which supports Magento 2.4.1 and later.

### Required Magento module

The Magento driver uses these parts of the GraphQL schema:

- the `graycoreGuestOrders` query
- the `GraycoreGuestOrder` type
- the `region_code` field of `OrderAddress`

Magento doesn't have them. Install [`graycore/magento2-guest-orders-graphql`](https://github.com/graycoreio/magento2-guest-orders-graphql) in your store to add them:

```bash
composer require graycore/magento2-guest-orders-graphql
bin/magento module:enable Graycore_GuestOrdersGraphQl
bin/magento setup:upgrade
```

## Usage

Inject the driver with the `DaffOrderDriver` token and call it directly. The following example lists the orders of a guest cart and loads one of them.

```ts
import {
  Component,
  inject,
} from '@angular/core';
import { Observable } from 'rxjs';

import {
  DaffOrder,
  DaffOrderCollection,
} from '@daffodil/order';
import {
  DaffOrderDriver,
  DaffOrderServiceInterface,
} from '@daffodil/order/driver';

@Component({
  selector: 'app-guest-orders',
  template: '',
})
export class GuestOrdersComponent {
  private orderDriver: DaffOrderServiceInterface = inject(DaffOrderDriver);

  listOrders(cartId: string): Observable<DaffOrderCollection> {
    return this.orderDriver.list(cartId);
  }

  getOrder(orderId: string, cartId: string): Observable<DaffOrder> {
    return this.orderDriver.get(orderId, cartId);
  }
}
```
