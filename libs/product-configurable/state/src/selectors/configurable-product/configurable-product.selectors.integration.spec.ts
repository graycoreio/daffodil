import { TestBed } from '@angular/core/testing';
import {
  StoreModule,
  combineReducers,
  Store,
  select,
} from '@ngrx/store';
import { TestScheduler } from 'rxjs/testing';

import {
  DaffProductLoadSuccess,
  daffProductReducers,
  DaffProductStateRootSlice,
  DAFF_PRODUCT_STORE_FEATURE_KEY,
} from '@daffodil/product/state';
import { DaffConfigurableProduct } from '@daffodil/product-configurable';
import {
  DAFF_CONFIGURABLE_PRODUCT_STORE_FEATURE_KEY,
  daffConfigurableProductReducers,
  getDaffConfigurableProductEntitiesSelectors,
  DaffConfigurableProductApplyAttribute,
} from '@daffodil/product-configurable/state';
import { DaffConfigurableProductFactory } from '@daffodil/product-configurable/testing';

import { getDaffConfigurableProductSelectors } from './configurable-product.selectors';

describe('Configurable Product Selectors | integration tests', () => {

  let store: Store<DaffProductStateRootSlice>;
  let configurableProductFactory: DaffConfigurableProductFactory;
  let stubConfigurableProduct: DaffConfigurableProduct;
  let testScheduler: TestScheduler;
  const {
    selectSelectableConfigurableProductAttributes,
  } = getDaffConfigurableProductSelectors();

  const {
    selectConfigurableProductAppliedAttributesAsDictionary,
  } = getDaffConfigurableProductEntitiesSelectors();

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({
          [DAFF_CONFIGURABLE_PRODUCT_STORE_FEATURE_KEY]: combineReducers(daffConfigurableProductReducers),
          [DAFF_PRODUCT_STORE_FEATURE_KEY]: combineReducers(daffProductReducers),
        }),
      ],
    });

    configurableProductFactory = TestBed.inject(DaffConfigurableProductFactory);
    store = TestBed.inject(Store);

    stubConfigurableProduct = configurableProductFactory.create();

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('when one attribute (material) is chosen', () => {

    beforeEach(() => {
      store.dispatch(new DaffProductLoadSuccess({
        id: stubConfigurableProduct.id,
        products: [stubConfigurableProduct],
      }));
      store.dispatch(new DaffConfigurableProductApplyAttribute(
        stubConfigurableProduct.id,
        'material',
        '2',
      ));
    });

    it(`should include all attribute values for the selected attribute code;
				should include only attributes values for the remaining attribute codes that match variants having the selected attribute value`, () => {
      const selector = store.pipe(select(selectSelectableConfigurableProductAttributes(stubConfigurableProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', {
          a: {
            color: ['0', '1'],
            size: ['1', '0'],
            material: ['0', '2', '1'],
          },
        });
      });
    });
  });

  describe('when more than one attribute (color and size) is chosen', () => {

    beforeEach(() => {
      store.dispatch(new DaffProductLoadSuccess({
        id: stubConfigurableProduct.id,
        products: [stubConfigurableProduct],
      }));
      store.dispatch(new DaffConfigurableProductApplyAttribute(
        stubConfigurableProduct.id,
        'color',
        '0',
      ));
      store.dispatch(new DaffConfigurableProductApplyAttribute(
        stubConfigurableProduct.id,
        'size',
        '1',
      ));
    });

    it(`should include all attribute values for the attribute code that was selected first;
				should include only attribute values for the second selected attribute code that match variants having the first selected attribute value;
				should include only attribute values for the remaining attribute codes that match variants having both the first and second selected attribute values`, () => {
      const selector = store.pipe(select(selectSelectableConfigurableProductAttributes(stubConfigurableProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', {
          a: {
            color: ['0', '1', '2'],
            size: ['0', '1', '2'],
            material: ['0', '2'],
          },
        });
      });
    });

    describe('and a different first selection (color) is chosen', () => {

      beforeEach(() => {
        store.dispatch(new DaffConfigurableProductApplyAttribute(
          stubConfigurableProduct.id,
          'color',
          '1',
        ));
      });

      it('should clear the second selection (size)', () => {
        const selector = store.pipe(select(selectConfigurableProductAppliedAttributesAsDictionary(stubConfigurableProduct.id)));
        testScheduler.run(({ expectObservable }) => {
          expectObservable(selector).toBe('a', {
            a: {
              color: '1',
            },
          });
        });
      });
    });

    describe('and a different second selection (size) is chosen', () => {

      beforeEach(() => {
        store.dispatch(new DaffConfigurableProductApplyAttribute(
          stubConfigurableProduct.id,
          'size',
          '0',
        ));
      });

      it('should not clear the first selection (color)', () => {
        const selector = store.pipe(select(selectConfigurableProductAppliedAttributesAsDictionary(stubConfigurableProduct.id)));
        testScheduler.run(({ expectObservable }) => {
          expectObservable(selector).toBe('a', {
            a: {
              color: '0',
              size: '0',
            },
          });
        });
      });
    });
  });

  it('returns a dictionary of attribute values that are still selectable', () => {
    store.dispatch(new DaffProductLoadSuccess({
      id: stubConfigurableProduct.id,
      products: [stubConfigurableProduct],
    }));
    const selector = store.pipe(select(selectSelectableConfigurableProductAttributes(stubConfigurableProduct.id)));
    testScheduler.run(({ expectObservable }) => {
      expectObservable(selector).toBe('a', {
        a: {
          color: ['0', '1', '2'],
          size: ['0', '1', '2'],
          material: ['0', '2', '1'],
        },
      });
    });
  });
});
