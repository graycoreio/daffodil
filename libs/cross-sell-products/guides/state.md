---
description: Read the cross-sell products of a cart in an Angular storefront with the NgRx state, facade, and selectors of @daffodil/cross-sell-products.
---

# State

`@daffodil/cross-sell-products/state` keeps the cross-sell products of the cart in your app's NgRx state. Read them with `DaffCrossSellProductsFacade` or with selectors.

## Overview

`@daffodil/cross-sell-products/state` has no actions or effects of its own. It listens to the cart actions of `@daffodil/cart/state` that return a cart, such as `DaffResolveCartSuccess`. Each time one returns a cart with cross-sell products:

- The cross-sell products are added to the product entities of `@daffodil/product/state`.
- The IDs of the cross-sell products are stored in the cross-sell products state.
- The cross-sell products are removed from the cart before `@daffodil/cart/state` stores it, so each product is only stored once.

The facade and the selectors join the IDs with the product entities, so a cross-sell product is always the same object as that product elsewhere in your app.

You don't dispatch an action to load cross-sell products. They arrive with the cart each time your app loads or changes it.

## Set up the state

`@daffodil/cross-sell-products/state` needs the state of `@daffodil/cart` and `@daffodil/product`, and a [cross-sell products driver](/libs/cross-sell-products/guides/drivers.md).

To set up the state, add `provideDaffCrossSellState` to the same providers as `provideDaffCartState` and `provideDaffProductState`. Your app must set up the store with `provideStore`:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';

import { provideDaffCartState } from '@daffodil/cart/state';
import { provideDaffCrossSellState } from '@daffodil/cross-sell-products/state';
import { provideDaffProductState } from '@daffodil/product/state';

export const appConfig: ApplicationConfig = {
  providers: [provideStore(), provideEffects(), provideDaffProductState(), provideDaffCartState(), provideDaffCrossSellState()],
};
```

> [!IMPORTANT]
> Provide the three states in the same place. If you provide the cart state in a lazy-loaded route, provide the product state and `provideDaffCrossSellState` in that route too.

## Use the facade

`DaffCrossSellProductsFacade` is the recommended way to read the state. Its `crossSellProducts$` emits the cross-sell products of the cart, and an empty list if the cart has none.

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

If your app extends `DaffProduct`, pass your type to the facade to get it back from `crossSellProducts$`:

```ts
import { inject } from '@angular/core';

import { DaffCrossSellProductsFacade } from '@daffodil/cross-sell-products/state';
import { DaffProduct } from '@daffodil/product';

interface MyProduct extends DaffProduct {
  rating: number;
}

const facade: DaffCrossSellProductsFacade<MyProduct> = inject(DaffCrossSellProductsFacade);
```

## Use the selectors

For more control, read the state with selectors. Call `getDaffCrossSellProductsSelectors` to get them. The function returns the same memoized selectors each time.

| Selector                       | Returns                                    |
| ------------------------------ | ------------------------------------------ |
| `selectCrossSellProductIds`    | The IDs of the cart's cross-sell products. |
| `selectCrossSellProducts`      | The cart's cross-sell products.            |
| `selectCrossSellProductsState` | The whole cross-sell products state.       |

The following example counts the cross-sell products of the cart.

```ts
import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { map, Observable } from 'rxjs';

import { DaffCrossSellProductStateRootSlice, getDaffCrossSellProductsSelectors } from '@daffodil/cross-sell-products/state';

@Injectable({ providedIn: 'root' })
export class CrossSellProductCountService {
  private store: Store<DaffCrossSellProductStateRootSlice> = inject(Store);

  readonly count$: Observable<number> = this.store.select(getDaffCrossSellProductsSelectors().selectCrossSellProductIds).pipe(map((ids) => ids.length));
}
```

## Testing

To test a component that uses the facade, add `provideDaffCrossSellProductsStateTesting` from `@daffodil/cross-sell-products/state/testing` to the providers of the test. It replaces `DaffCrossSellProductsFacade` with `MockDaffCrossSellProductsFacade`, whose `crossSellProducts$` is a `BehaviorSubject` that your test sets.

```ts
import { TestBed } from '@angular/core/testing';

import { MockDaffCrossSellProductsFacade, provideDaffCrossSellProductsStateTesting } from '@daffodil/cross-sell-products/state/testing';
import { DaffProductFactory } from '@daffodil/product/testing';

import { CrossSellProductsComponent } from './cross-sell-products.component';

describe('CrossSellProductsComponent', () => {
  it('shows a link for each cross-sell product', () => {
    TestBed.configureTestingModule({
      imports: [CrossSellProductsComponent],
      providers: [provideDaffCrossSellProductsStateTesting()],
    });
    const fixture = TestBed.createComponent(CrossSellProductsComponent);
    const facade = TestBed.inject(MockDaffCrossSellProductsFacade);

    facade.crossSellProducts$.next(TestBed.inject(DaffProductFactory).createMany(2));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('a').length).toEqual(2);
  });
});
```

`DaffCartWithCrossSellProductsFactory` from `@daffodil/cross-sell-products/testing` creates a cart with fake cross-sell products, for tests that dispatch a cart action to a real store.
