import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import {
  StoreModule,
  Store,
  select,
} from '@ngrx/store';
import { TestScheduler } from 'rxjs/testing';

import { DaffTestingCartDriverModule } from '@daffodil/cart/driver/testing';
import {
  DaffCartStateModule,
  DaffResolveCartSuccess,
} from '@daffodil/cart/state';
import { DaffCartWithCrossSellProducts } from '@daffodil/cross-sell-products';
import {
  provideDaffCrossSellState,
  DaffCrossSellProductStateRootSlice,
} from '@daffodil/cross-sell-products/state';
import { DaffCartWithCrossSellProductsFactory } from '@daffodil/cross-sell-products/testing';
import { DaffProductTestingDriverModule } from '@daffodil/product/driver/testing';
import {
  DAFF_PRODUCT_STORE_FEATURE_KEY,
  DaffProductStateModule,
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
      imports: [
        StoreModule.forRoot({}),
        EffectsModule.forRoot(),
        DaffProductTestingDriverModule.forRoot(),
        DaffTestingCartDriverModule.forRoot(),
        DaffCartStateModule,
        DaffProductStateModule,
      ],
      providers: [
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
        expectObservable(selector).toBe('a', { a: mockCart.crossSellIds });
      });
    });
  });

  describe('selectCrossSellProducts', () => {

    it('returns the cross-sell products', (done) => {
      store.subscribe((state) => {
        const selector = store.pipe(select(selectCrossSellProducts));

        testScheduler.run(({ expectObservable }) => {
          expectObservable(selector).toBe('a', { a: mockCart.crossSellIds.map((id) => state[DAFF_PRODUCT_STORE_FEATURE_KEY].products.entities[id]) });
        });
        done();
      });
    });
  });
});
