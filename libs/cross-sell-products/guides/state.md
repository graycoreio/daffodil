---
description: Read the cross-sell products of a cart in an Angular storefront with the NgRx state, facade, and selector of @daffodil/cross-sell-products.
---

# State

`@daffodil/cross-sell-products/state` reads the cross-sell products of the cart from your app's NgRx state. Read them with `DaffCrossSellProductsFacade` or with a selector.

## Overview

`@daffodil/cross-sell-products/state` has no actions, effects, or reducers of its own. A [cross-sell products driver](/libs/cross-sell-products/guides/drivers.md) adds the cross-sell products to each cart in its `crossSells` field, and `@daffodil/cart/state` stores them with the cart. The facade and the selector read that field.

You don't dispatch an action to load cross-sell products. They arrive with the cart each time your app loads or changes it. If a cart action returns a part of the cart that has no `crossSells` field, the state keeps the cross-sell products that it has.

## Set up the state

`@daffodil/cross-sell-products/state` has nothing to set up. It needs the state of `@daffodil/cart` and a [cross-sell products driver](/libs/cross-sell-products/guides/drivers.md):

```ts
import { ApplicationConfig } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';

import { provideDaffCartState } from '@daffodil/cart/state';

export const appConfig: ApplicationConfig = {
  providers: [
    provideStore(),
    provideEffects(),
    provideDaffCartState(),
  ],
};
```

## Use the facade

`DaffCrossSellProductsFacade` is the recommended way to read the state. Its `crossSellProducts$` emits the cross-sell products of the cart, and an empty list if the cart has none.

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

If your app adds fields to `DaffProduct`, declare them on the model, in any file that your app compiles. `crossSellProducts$` then emits products that have them:

```ts
declare module '@daffodil/product' {
  interface DaffProduct {
    rating: number;
  }
}
```

## Use the selector

For more control, read the state with `selectCrossSellProducts`. It returns the cross-sell products of the cart, and an empty list if the cart has none.

The following example counts the cross-sell products of the cart.

```ts
import {
  inject,
  Injectable,
} from '@angular/core';
import { Store } from '@ngrx/store';
import {
  map,
  Observable,
} from 'rxjs';

import { DaffCartStateRootSlice } from '@daffodil/cart/state';
import { selectCrossSellProducts } from '@daffodil/cross-sell-products/state';

@Injectable({ providedIn: 'root' })
export class CrossSellProductCountService {
  private store: Store<DaffCartStateRootSlice> = inject(Store);

  readonly count$: Observable<number> = this.store.select(selectCrossSellProducts).pipe(map((products) => products.length));
}
```

## Testing

To test a component that uses the facade, add `provideDaffCrossSellProductsStateTesting` from `@daffodil/cross-sell-products/state/testing` to the providers of the test. It replaces `DaffCrossSellProductsFacade` with `MockDaffCrossSellProductsFacade`, whose `crossSellProducts$` is a `BehaviorSubject` that your test sets.

```ts
import { TestBed } from '@angular/core/testing';

import {
  MockDaffCrossSellProductsFacade,
  provideDaffCrossSellProductsStateTesting,
} from '@daffodil/cross-sell-products/state/testing';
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
