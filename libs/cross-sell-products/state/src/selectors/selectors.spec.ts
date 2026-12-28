import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import {
  provideStore,
  Store,
} from '@ngrx/store';
import { TestScheduler } from 'rxjs/testing';

import { DaffCart } from '@daffodil/cart';
import { provideDaffCartTestingDriver } from '@daffodil/cart/driver/testing';
import {
  DaffCartStateRootSlice,
  DaffResolveCartSuccess,
  provideDaffCartState,
} from '@daffodil/cart/state';
import { DaffCartCrossSellProducts } from '@daffodil/cross-sell-products';
import { DaffProductTypeEnum } from '@daffodil/product';

import { selectCrossSellProducts } from './selectors';

describe('@daffodil/cross-sell-products/state | selectCrossSellProducts', () => {
  let store: Store<DaffCartStateRootSlice>;
  let testScheduler: TestScheduler;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideEffects(),
        provideDaffCartTestingDriver(),
        provideDaffCartState(),
      ],
    });

    store = TestBed.inject(Store);
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('should return the cross-sell products of the cart', () => {
    store.dispatch(new DaffResolveCartSuccess(<DaffCart & DaffCartCrossSellProducts>{
      id: 'cart',
      crossSells: [
        { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
        { id: 'b', type: DaffProductTypeEnum.Simple, url: '/b', name: 'B', thumbnail: null },
      ],
    }));

    testScheduler.run(({ expectObservable }) => {
      expectObservable(store.select(selectCrossSellProducts)).toBe('a', {
        a: [
          { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
          { id: 'b', type: DaffProductTypeEnum.Simple, url: '/b', name: 'B', thumbnail: null },
        ],
      });
    });
  });

  it('should return an empty list when the cart has no cross-sell products', () => {
    store.dispatch(new DaffResolveCartSuccess(<DaffCart>{ id: 'cart' }));

    testScheduler.run(({ expectObservable }) => {
      expectObservable(store.select(selectCrossSellProducts)).toBe('a', { a: []});
    });
  });

  it('should keep the cross-sell products when a later cart does not have the field', () => {
    store.dispatch(new DaffResolveCartSuccess(<DaffCart & DaffCartCrossSellProducts>{
      id: 'cart',
      crossSells: [
        { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
      ],
    }));
    store.dispatch(new DaffResolveCartSuccess(<DaffCart>{ id: 'cart', coupons: []}));

    testScheduler.run(({ expectObservable }) => {
      expectObservable(store.select(selectCrossSellProducts)).toBe('a', {
        a: [
          { id: 'a', type: DaffProductTypeEnum.Simple, url: '/a', name: 'A', thumbnail: null },
        ],
      });
    });
  });
});
