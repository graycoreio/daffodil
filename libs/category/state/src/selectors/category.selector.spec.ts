import { TestBed } from '@angular/core/testing';
import {
  StoreModule,
  combineReducers,
  Store,
  select,
} from '@ngrx/store';
import { TestScheduler } from 'rxjs/testing';

import {
  DaffCategory,
  DaffCategoryPageMetadata,
} from '@daffodil/category';
import {
  DaffCategoryStateRootSlice,
  daffCategoryReducers,
  DaffCategoryPageLoadSuccess,
  DAFF_CATEGORY_STORE_FEATURE_KEY,
  DaffCategoryPageChangePageSize,
} from '@daffodil/category/state';
import {
  DaffCategoryFactory,
  DaffCategoryPageMetadataFactory,
} from '@daffodil/category/testing';
import { DaffFilterType } from '@daffodil/core';
import { DaffProduct } from '@daffodil/product';
import {
  DaffProductGridLoadSuccess,
  daffProductReducers,
  DAFF_PRODUCT_STORE_FEATURE_KEY,
} from '@daffodil/product/state';
import { DaffProductFactory } from '@daffodil/product/testing';

import { getDaffCategorySelectors } from './category.selector';

describe('@daffodil/category/state | DaffCategorySelectors', () => {

  let store: Store<DaffCategoryStateRootSlice>;
  let testScheduler: TestScheduler;

  let categoryFactory: DaffCategoryFactory;
  let metadataFactory: DaffCategoryPageMetadataFactory;
  let productFactory: DaffProductFactory;

  let stubCategory: DaffCategory;
  let stubMetadata: DaffCategoryPageMetadata;
  let product: DaffProduct;

  const categorySelectors = getDaffCategorySelectors();

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({
          [DAFF_CATEGORY_STORE_FEATURE_KEY]: combineReducers(daffCategoryReducers),
          [DAFF_PRODUCT_STORE_FEATURE_KEY]: combineReducers(daffProductReducers),
        }),
      ],
    });

    categoryFactory = TestBed.inject(DaffCategoryFactory);
    metadataFactory = TestBed.inject(DaffCategoryPageMetadataFactory);
    productFactory = TestBed.inject(DaffProductFactory);

    stubCategory = categoryFactory.create();
    product = productFactory.create();
    stubMetadata = metadataFactory.create();
    stubMetadata.id = stubCategory.id;
    stubMetadata.ids = [product.id];
    stubCategory.product_ids = [product.id];
    stubMetadata.filters = {
      name: {
        name: 'name',
        type: DaffFilterType.Equal,
        label: 'label',
        options: {
          value: {
            applied: false,
            label: 'option_label',
            value: 'value',
            count: 2,
          },
        },
      },
      name2: {
        name: 'name2',
        type: DaffFilterType.Equal,
        label: 'label2',
        options: {
          value2: {
            applied: false,
            label: 'option_label2',
            value: 'value2',
            count: 2,
          },
        },
      },
    };
    store = TestBed.inject(Store);

    store.dispatch(new DaffCategoryPageLoadSuccess({ category: stubCategory, categoryPageMetadata: stubMetadata, products: null }));
    store.dispatch(new DaffProductGridLoadSuccess([product]));

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('selectCurrentCategory', () => {

    it('selects the current category', () => {
      const selector = store.pipe(select(categorySelectors.selectCurrentCategory));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: stubCategory });
      });
    });
  });

  describe('selectCategoryPageProducts', () => {
    it('selects the products of the current category', () => {
      const selector = store.pipe(select(categorySelectors.selectCategoryPageProducts));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: [product]});
      });
    });

    it('selects the products in the right order', () => {
      const selector = store.pipe(select(categorySelectors.selectCategoryPageProducts));

      const productA = productFactory.create();
      const productB = productFactory.create();

      //Load a set of products
      const loadA = new DaffCategoryPageLoadSuccess({
        category: <any>{
          ...stubCategory,
          product_ids: [productA.id, productB.id],
        },
        categoryPageMetadata: {
          ...stubMetadata,
          ids: [productA.id, productB.id],
        },
        products: [productA, productB],
      });
      const loadAProducts = new DaffProductGridLoadSuccess([
        productA,
        productB,
      ]);
      store.dispatch(loadAProducts);
      store.dispatch(loadA);
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: [productA, productB]});
      });

      //Load the same products in a different order
      const loadB = new DaffCategoryPageLoadSuccess({
        category: <any>{
          ...stubCategory,
          product_ids: [productB.id, productA.id],
        },
        categoryPageMetadata: {
          ...stubMetadata,
          ids: [productB.id, productA.id],
        },
        products: [productA, productB],
      });
      const loadBProducts = new DaffProductGridLoadSuccess([
        productA,
        productB,
      ]);

      store.dispatch(loadBProducts);
      store.dispatch(loadB);

      testScheduler = new TestScheduler((actual, expected) => {
        expect(actual).toEqual(expected);
      });
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('b', { b: [productB, productA]});
      });
    });
  });

  describe('selectCategory', () => {

    it('selects the category by id', () => {
      const selector = store.pipe(select(categorySelectors.selectCategory(stubCategory.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: stubCategory });
      });
    });

    it('should not emit when an unrelated piece of state changes', () => {
      const spy = jasmine.createSpy();
      const selector = store.pipe(select(categorySelectors.selectCategory(stubCategory.id)));

      selector.subscribe(spy);

      store.dispatch(new DaffCategoryPageChangePageSize(5));

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('selectProductsByCategory', () => {

    it('selects products by category', () => {
      const selector = store.pipe(select(categorySelectors.selectProductsByCategory(stubCategory.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: [product]});
      });
    });

    it('should not emit when an unrelated piece of state changes', () => {
      const spy = jasmine.createSpy();
      const selector = store.pipe(select(categorySelectors.selectProductsByCategory(stubCategory.id)));

      selector.subscribe(spy);

      store.dispatch(new DaffCategoryPageChangePageSize(5));

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('selectTotalProductsByCategory', () => {

    it('selects products by category', () => {
      const selector = store.pipe(select(categorySelectors.selectTotalProductsByCategory(stubCategory.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: 1 });
      });
    });

    it('should not emit when an unrelated piece of state changes', () => {
      const spy = jasmine.createSpy();
      const selector = store.pipe(select(categorySelectors.selectTotalProductsByCategory(stubCategory.id)));

      selector.subscribe(spy);

      store.dispatch(new DaffCategoryPageChangePageSize(5));

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
