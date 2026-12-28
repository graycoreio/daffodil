# @daffodil/cross-sell-products

`@daffodil/cross-sell-products` adds cross-sell products to the cart of an Angular storefront. Use it to show products that go well with the products in a customer's cart.

## Overview

A cross-sell product is a product that a store suggests because of what is already in the cart, such as a phone case for a phone. The store's platform decides which products these are.

`@daffodil/cross-sell-products` is an optional package that extends `@daffodil/cart` and `@daffodil/product`:

- Its drivers load the cross-sell products together with the cart. Your app makes no extra request.
- Its state stores the cross-sell products with the other products of `@daffodil/product/state`.
- `DaffCrossSellProductsFacade` gives you the cross-sell products of the current cart.

## Installation

To install `@daffodil/cross-sell-products`, use the following commands in your terminal.

Install with npm:

```bash
npm install @daffodil/cross-sell-products --save
```

Install with yarn:

```bash
yarn add @daffodil/cross-sell-products
```

## Getting started

`@daffodil/cross-sell-products` needs the state and a driver of both `@daffodil/cart` and `@daffodil/product`. Set those up first.

1. Add `provideDaffCrossSellState` to the same providers as `provideDaffCartState` and `provideDaffProductState`.
2. Add the cross-sell products driver for your platform. See [drivers](#drivers).

The following example sets up the state and the Magento driver in your app config:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';

import { provideDaffCartMagentoDriver } from '@daffodil/cart/driver/magento/auto';
import { provideDaffCartState } from '@daffodil/cart/state';
import { provideMagentoCrossSellProductsDriver } from '@daffodil/cross-sell-products/driver/magento/auto';
import { provideDaffCrossSellState } from '@daffodil/cross-sell-products/state';
import { provideMagentoDriver } from '@daffodil/driver/magento/auto';
import { provideDaffProductMagentoDriver } from '@daffodil/product/driver/magento/auto';
import { provideDaffProductState } from '@daffodil/product/state';

export const appConfig: ApplicationConfig = {
  providers: [provideStore(), provideEffects(), provideMagentoDriver({ uri: 'https://www.example.com/graphql' }), provideDaffProductMagentoDriver(), provideDaffCartMagentoDriver(), provideMagentoCrossSellProductsDriver(), provideDaffProductState(), provideDaffCartState(), provideDaffCrossSellState()],
};
```

## Usage

Inject `DaffCrossSellProductsFacade` and read `crossSellProducts$`. It emits the cross-sell products of the cart each time your app loads or changes the cart.

```ts
import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { DaffCrossSellProductsFacade } from '@daffodil/cross-sell-products/state';

@Component({
  selector: 'app-cross-sell-products',
  imports: [AsyncPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (product of crossSellProducts$ | async; track product.id) {
      <a [href]="product.url">{{ product.name }}</a>
    }
  `,
})
export class CrossSellProductsComponent {
  readonly crossSellProducts$ = inject(DaffCrossSellProductsFacade).crossSellProducts$;
}
```

The cart that the `@daffodil/cart` driver returns is a `DaffCartWithCrossSellProducts`. If you call the driver without the state, read the products from its `crossSells` field.

## Drivers

Set up the cross-sell products driver for the same platform as your `@daffodil/cart` and `@daffodil/product` drivers. Only set up one at a time.

| Platform  | Provider                                 | Import from                                         |
| --------- | ---------------------------------------- | --------------------------------------------------- |
| Magento   | `provideMagentoCrossSellProductsDriver`  | `@daffodil/cross-sell-products/driver/magento/auto` |
| In-memory | `provideInMemoryCrossSellProductsDriver` | `@daffodil/cross-sell-products/driver/in-memory`    |

The Magento driver adds the cross-sell products of each cart item to the cart queries of `@daffodil/cart`. The in-memory driver adds fake cross-sell products to the carts of the `@daffodil/cart` in-memory driver, so you can develop without a platform. Don't use it in production.

> [!NOTE]
> An import from `@daffodil/cross-sell-products/driver/magento/auto` only works when your build sets a Magento version. See [automatically versioned drivers](/docs/guides/essentials/drivers.md#automatically-versioned-drivers). Otherwise, import from a specific version, such as `@daffodil/cross-sell-products/driver/magento/2.4.7`.

## Testing

To test a component that uses the facade, import `DaffCrossSellProductsStateTestingModule` from `@daffodil/cross-sell-products/state/testing`. It replaces `DaffCrossSellProductsFacade` with `MockDaffCrossSellProductsFacade`, whose `crossSellProducts$` is a `BehaviorSubject` that your test can set.

`DaffCartWithCrossSellProductsFactory` from `@daffodil/cross-sell-products/testing` creates a cart with fake cross-sell products.
