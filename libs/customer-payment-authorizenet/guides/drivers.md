---
description: Set up the @daffodil/customer-payment-authorizenet Magento driver to manage a customer's saved Authorize.net cards in your Angular storefront.
---

# Drivers

`@daffodil/customer-payment-authorizenet` manages the saved Authorize.net cards of a customer through a driver. Set up the driver of your platform in your app config.

## Magento

The Magento driver lists, loads, adds, updates, and deletes the saved Authorize.net cards of a customer through Magento's GraphQL API. `provideDaffCustomerPaymentAuthorizeNetMagentoDriver` provides it as the `DaffCustomerPaymentDriver` of `@daffodil/customer-payment`.

> [!IMPORTANT]
> The Magento driver only works if your store has the module in [required Magento module](#required-magento-module).

The driver uses the Magento driver of `@daffodil/authorizenet` to create the token of a new card, so set up both. Add `provideMagentoDriver`, `provideDaffAuthorizeNetMagentoDriver`, and `provideDaffCustomerPaymentAuthorizeNetMagentoDriver` to the providers of your app config:

```ts
import { ApplicationConfig } from '@angular/core';

import { provideDaffAuthorizeNetMagentoDriver } from '@daffodil/authorizenet/driver/magento/auto';
import { provideDaffCustomerPaymentAuthorizeNetMagentoDriver } from '@daffodil/customer-payment-authorizenet/driver/magento/auto';
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';

export const appConfig: ApplicationConfig = {
  providers: [
    provideMagentoDriver({ uri: 'https://www.example.com/graphql' }),
    provideDaffAuthorizeNetMagentoDriver({
      // The credentials of your Authorize.net account.
      apiLoginID: 'my-api-login-id',
      clientKey: 'my-client-key',
    }),
    provideDaffCustomerPaymentAuthorizeNetMagentoDriver(),
  ],
};
```

> [!NOTE]
> An import from `@daffodil/customer-payment-authorizenet/driver/magento/auto` only works when your build sets a Magento version. See [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers). Otherwise, import from a specific version, such as `@daffodil/customer-payment-authorizenet/driver/magento/2.4.7`.

### Required Magento module

Magento has no GraphQL API for the saved Authorize.net cards of a customer. The Magento driver uses the one that the [ParadoxLabs Authorize.net CIM module](https://paradoxlabs.com/magento2-authorize-net-cim-payment-module.html) adds:

- the `tokenBaseCards` query
- the `createTokenBaseCard`, `updateTokenBaseCard`, and `deleteTokenBaseCard` mutations
- the `TokenBaseCard` type

This is a commercial module from another company. Install it in your store before you use the driver, and follow ParadoxLabs' instructions to do so.

## Usage

Inject the driver with the `DaffCustomerPaymentDriver` token and call it directly. The following example lists the saved cards of the customer and deletes one of them.

```ts
import {
  Component,
  inject,
} from '@angular/core';
import { Observable } from 'rxjs';

import { DaffCustomerPayment } from '@daffodil/customer-payment';
import {
  DaffCustomerPaymentDriver,
  DaffCustomerPaymentDriverInterface,
} from '@daffodil/customer-payment/driver';

@Component({
  selector: 'app-saved-cards',
  template: '',
})
export class SavedCardsComponent {
  private paymentDriver: DaffCustomerPaymentDriverInterface = inject(DaffCustomerPaymentDriver);

  listCards(): Observable<DaffCustomerPayment[]> {
    return this.paymentDriver.list();
  }

  // Returns the cards that the customer has left.
  deleteCard(cardId: string): Observable<DaffCustomerPayment[]> {
    return this.paymentDriver.delete(cardId);
  }
}
```
