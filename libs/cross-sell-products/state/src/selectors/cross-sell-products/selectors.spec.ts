import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import {
  provideStore,
  Store,
  select,
} from '@ngrx/store';
import { TestScheduler } from 'rxjs/testing';

import { provideDaffCartTestingDriver } from '@daffodil/cart/driver/testing';
import {
  provideDaffCartState,
  DaffResolveCartSuccess,
} from '@daffodil/cart/state';
import { DaffCartWithCrossSellProducts } from '@daffodil/cross-sell-products';
import {
  provideDaffCrossSellState,
  DaffCrossSellProductStateRootSlice,
} from '@daffodil/cross-sell-products/state';
import { DaffCartWithCrossSellProductsFactory } from '@daffodil/cross-sell-products/testing';
import { provideDaffProductTestingDriver } from '@daffodil/product/driver/testing';
import {
  DAFF_PRODUCT_STORE_FEATURE_KEY,
  provideDaffProductState,
} from '@daffodil/product/state';

import { getDaffCrossSellProductsPageSelectors } from './selectors';

describe('selectCrossSellProductsState', () => {
  let store: Store<DaffCrossSellProductStateRootSlice>;
  let crossSellProductFactory: DaffCartWithCrossSellProductsFactory;
  let mockCart: DaffCartWithCrossSellProducts;
  let testScheduler: TestScheduler;
  const {
    selectCrossSellProductIds,
    selectCrossSellProducts,
  } = getDaffCrossSellProductsPageSelectors();

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideEffects(),
        provideDaffProductTestingDriver(),
        provideDaffCartTestingDriver(),
        provideDaffCartState(),
        provideDaffProductState(),
        provideDaffCrossSellState(),
      ],
    });

    store = TestBed.inject(Store);
    crossSellProductFactory = TestBed.inject(DaffCartWithCrossSellProductsFactory);

    mockCart = crossSellProductFactory.create();

    store.dispatch(new DaffResolveCartSuccess(mockCart));

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('selectCrossSellProductIds', () => {

    it('returns the cross-sell product IDs', () => {
      const selector = store.pipe(select(selectCrossSellProductIds));

      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: mockCart.crossSells.map(({ id }) => id) });
      });
    });
  });

  describe('selectCrossSellProducts', () => {

    it('returns the cross-sell products', (done) => {
      store.subscribe((state) => {
        const selector = store.pipe(select(selectCrossSellProducts));

        testScheduler.run(({ expectObservable }) => {
          expectObservable(selector).toBe('a', { a: mockCart.crossSells.map(({ id }) => state[DAFF_PRODUCT_STORE_FEATURE_KEY].products.entities[id]) });
        });
        done();
      });
    });
  });
});
