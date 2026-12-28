---
description: Set up a @daffodil/customer-store-credit driver to load a customer's store credit in your Angular storefront with Magento or the in-memory driver.
---

# Drivers

`@daffodil/customer-store-credit` loads the store credit of a customer through a driver. Choose the driver for your platform and set it up in your app config. Only set up one `@daffodil/customer-store-credit` driver at a time.

## In-memory

The in-memory driver returns a fake store credit balance, so you can develop without a platform. Don't use it in production.

To set up the driver, add `provideDaffInMemoryDriver` and `provideDaffCustomerStoreCreditInMemoryDriver` to the providers of your app config:

```ts
import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';

import { provideDaffCustomerStoreCreditInMemoryDriver } from '@daffodil/customer-store-credit/driver/in-memory';
import { provideDaffInMemoryDriver } from '@daffodil/driver/in-memory';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideDaffInMemoryDriver(),
    provideDaffCustomerStoreCreditInMemoryDriver(),
  ],
};
```

## Magento

The Magento driver loads the store credit of the customer from Magento's GraphQL API. It also adds the store credit total to the orders that the `@daffodil/customer-order` Magento driver loads.

> [!IMPORTANT]
> Store credit is a feature of Adobe Commerce. If your store runs Magento Open Source or Mage-OS, see [required Magento module](#required-magento-module).

To set up the driver, add `provideMagentoDriver` and `provideDaffCustomerStoreCreditMagentoDriver` to the providers of your app config:

```ts
import { ApplicationConfig } from '@angular/core';

import { provideDaffCustomerStoreCreditMagentoDriver } from '@daffodil/customer-store-credit/driver/magento/auto';
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMagentoDriver({ uri: 'https://www.example.com/graphql' }),
    provideDaffCustomerStoreCreditMagentoDriver(),
  ],
};
```

> [!NOTE]
> An import from `@daffodil/customer-store-credit/driver/magento/auto` only works when your build sets a Magento version. See [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers). Otherwise, import from a specific version, such as `@daffodil/customer-store-credit/driver/magento/2.4.7`.

### Required Magento module

The Magento driver uses these parts of the GraphQL schema of Adobe Commerce:

- the `store_credit` field of `Customer`
- the `total_store_credit` field of `OrderTotal`

Adobe Commerce has them, so it needs no extra module. Magento Open Source and Mage-OS don't have them. If you use one of these, install a module that adds them to your store before you use the driver.

## Usage

Inject the driver with the `DaffCustomerStoreCreditDriver` token and call it directly. The following example loads the store credit of the customer who is logged in.

```ts
import {
  Component,
  inject,
} from '@angular/core';
import { Observable } from 'rxjs';

import { DaffCustomerStoreCredit } from '@daffodil/customer-store-credit';
import {
  DaffCustomerStoreCreditDriver,
  DaffCustomerStoreCreditDriverInterface,
} from '@daffodil/customer-store-credit/driver';

@Component({
  selector: 'app-store-credit',
  template: '',
})
export class StoreCreditComponent {
  private storeCreditDriver: DaffCustomerStoreCreditDriverInterface = inject(DaffCustomerStoreCreditDriver);

  // The store credit has the customer's `balance`.
  getStoreCredit(): Observable<DaffCustomerStoreCredit> {
    return this.storeCreditDriver.get();
  }
}
```
