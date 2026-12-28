# @daffodil/cross-sell-products

`@daffodil/cross-sell-products` adds cross-sell products to the cart of an Angular storefront. Use it to show products that go well with the products in a customer's cart.

## Overview

A cross-sell product is a product that a store suggests because of what is already in the cart, such as a phone case for a phone. The store's platform decides which products these are.

`@daffodil/cross-sell-products` is an optional package that extends `@daffodil/cart` and `@daffodil/product`:

- Its drivers add the cross-sell products to the carts that the cart driver returns. Your app calls nothing extra.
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
2. Add the cross-sell products driver for your platform. See the [drivers guide](/libs/cross-sell-products/guides/drivers.md).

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
import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';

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

See the [state guide](/libs/cross-sell-products/guides/state.md) for the selectors and for testing.

## Drivers

See the [drivers guide](/libs/cross-sell-products/guides/drivers.md) to load cross-sell products with Magento or the in-memory driver.
