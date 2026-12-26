import { TestBed } from '@angular/core/testing';
import {
  StoreModule,
  combineReducers,
  Store,
  select,
} from '@ngrx/store';
import { TestScheduler } from 'rxjs/testing';

import { DaffProduct } from '@daffodil/product';
import {
  DaffProductLoad,
  DaffProductGridLoadSuccess,
  DaffProductGridReset,
  DaffProductStateRootSlice,
  daffProductReducers,
  DAFF_PRODUCT_STORE_FEATURE_KEY,
} from '@daffodil/product/state';
import { DaffProductFactory } from '@daffodil/product/testing';

import { getDaffProductGridSelectors } from './product-grid.selectors';

describe('selectProductState', () => {

  let store: Store<DaffProductStateRootSlice>;
  let productFactory: DaffProductFactory;
  let mockProduct: DaffProduct;
  let testScheduler: TestScheduler;
  const {
    selectProductGridState,
    selectProductGridLoadingState,
  } = getDaffProductGridSelectors();

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({
          [DAFF_PRODUCT_STORE_FEATURE_KEY]: combineReducers(daffProductReducers),
        }),
      ],
    });

    productFactory = TestBed.inject(DaffProductFactory);
    store = TestBed.inject(Store);

    mockProduct = productFactory.create();

    store.dispatch(new DaffProductGridReset());
    store.dispatch(new DaffProductGridLoadSuccess(new Array(mockProduct)));
    store.dispatch(new DaffProductLoad(mockProduct.id));

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('ProductGridState', () => {

    describe('selectProductGridState', () => {

      it('selects product grid state', () => {
        const expectedGridState = {
          products: [],
          loading: false,
          errors: [],
        };
        const selector = store.pipe(select(selectProductGridState));

        testScheduler.run(({ expectObservable }) => {
          expectObservable(selector).toBe('a', { a: expectedGridState });
        });
      });
    });

    describe('selectProductGridLoadingState', () => {

      it('selects product grid loading state', () => {
        const selector = store.pipe(select(selectProductGridLoadingState));

        testScheduler.run(({ expectObservable }) => {
          expectObservable(selector).toBe('a', { a: false });
        });
      });
    });
  });
});
