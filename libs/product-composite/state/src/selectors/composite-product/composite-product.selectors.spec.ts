import { TestBed } from '@angular/core/testing';
import { Dictionary } from '@ngrx/entity';
import {
  StoreModule,
  combineReducers,
  Store,
  select,
} from '@ngrx/store';
import { TestScheduler } from 'rxjs/testing';

import {
  daffAdd,
  daffDivide,
  daffMultiply,
  daffSubtract,
} from '@daffodil/core';
import { DaffProduct } from '@daffodil/product';
import {
  DaffProductLoadSuccess,
  DaffProductGridLoad,
  daffProductReducers,
  DAFF_PRODUCT_STORE_FEATURE_KEY,
} from '@daffodil/product/state';
import { DaffProductFactory } from '@daffodil/product/testing';
import {
  DaffCompositeProduct,
  DaffCompositeConfigurationItem,
} from '@daffodil/product-composite';
import {
  DaffCompositeProductApplyOption,
  daffCompositeProductReducers,
  DaffCompositeProductStateRootSlice ,
  DAFF_COMPOSITE_PRODUCT_STORE_FEATURE_KEY,
} from '@daffodil/product-composite/state';
import { DaffCompositeProductFactory } from '@daffodil/product-composite/testing';

import { getDaffCompositeProductPriceSelectors } from './composite-product.selectors';

describe('@daffodil/product-composite/state | getDaffCompositeProductPriceSelectors | integration tests', () => {
  let store: Store<DaffCompositeProductStateRootSlice>;
  let compositeProductFactory: DaffCompositeProductFactory;
  let productFactory: DaffProductFactory;
  let stubCompositeProduct: DaffCompositeProduct;
  let stubProduct: DaffProduct;
  let testScheduler: TestScheduler;
  const {
    selectCompositeProductRequiredItemPricesForConfiguration,
    selectCompositeProductOptionalItemPricesForConfiguration,
    selectCompositeProductPricesAsCurrentlyConfigured,
    selectCompositeProductDiscountAmount,
    selectCompositeProductDiscountPercent,
  } = getDaffCompositeProductPriceSelectors();
  const stubPrice00 = 10;
  const stubDiscountAmount00 = 2;
  const stubPrice01 = 20;
  const stubDiscountAmount01 = 1;
  const stubPrice10 = 30;
  const stubDiscountAmount10 = 3;
  const stubPrice11 = 40;
  const stubDiscountAmount11 = 4;
  const stubQty0 = 3;
  const stubQty1 = 2;
  const stubOptionQty00 = 3;
  const stubOptionQty01 = 2;
  const stubOptionQty10 = 2;
  const stubOptionQty11 = 4;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({
          [DAFF_PRODUCT_STORE_FEATURE_KEY]: combineReducers(daffProductReducers),
          [DAFF_COMPOSITE_PRODUCT_STORE_FEATURE_KEY]: combineReducers(daffCompositeProductReducers),
        }),
      ],
    });

    productFactory = TestBed.inject(DaffProductFactory);
    compositeProductFactory = TestBed.inject(DaffCompositeProductFactory);

    stubCompositeProduct = compositeProductFactory.create();
    stubProduct = productFactory.create();

    // setup: set items to required, set a default option on each item, and set prices/discounts.
    stubCompositeProduct.items[0].required = true;
    stubCompositeProduct.items[0].options[0].is_default = true;
    stubCompositeProduct.items[0].options[0].price = stubPrice00;
    stubCompositeProduct.items[0].options[0].quantity = stubOptionQty00;
    stubCompositeProduct.items[0].options[1].price = stubPrice01;
    stubCompositeProduct.items[0].options[1].quantity = stubOptionQty01;
    stubCompositeProduct.items[0].options[0].discount = {
      amount: stubDiscountAmount00,
      percent: null,
    };
    stubCompositeProduct.items[0].options[1].discount = {
      amount: stubDiscountAmount01,
      percent: null,
    };
    stubCompositeProduct.items[1].required = false;
    stubCompositeProduct.items[1].options[0].is_default = false;
    stubCompositeProduct.items[1].options[0].price = stubPrice10;
    stubCompositeProduct.items[1].options[1].price = stubPrice11;
    stubCompositeProduct.items[1].options[0].quantity = stubOptionQty10;
    stubCompositeProduct.items[1].options[1].quantity = stubOptionQty11;
    stubCompositeProduct.items[1].options[0].discount = {
      amount: stubDiscountAmount10,
      percent: null,
    };
    stubCompositeProduct.items[1].options[1].discount = {
      amount: stubDiscountAmount11,
      percent: null,
    };
    store = TestBed.inject(Store);
    store.dispatch(new DaffProductLoadSuccess({
      id: stubCompositeProduct.id,
      products: [stubCompositeProduct, stubProduct],
    }));

    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('selectCompositeProductRequiredItemPricesForConfiguration', () => {

    it('should return undefined when the product is not a composite product', () => {
      const selector = store.pipe(select(selectCompositeProductRequiredItemPricesForConfiguration(stubProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: undefined });
      });
    });

    it('should not emit when an unrelated piece of state changes', () => {
      const spy = jasmine.createSpy();
      const selector = store.pipe(select(selectCompositeProductRequiredItemPricesForConfiguration(stubCompositeProduct.id)));

      selector.subscribe(spy);

      store.dispatch(new DaffProductGridLoad());

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should return the broadest price range according to the option quantities when no configuration is provided', () => {
      const selector = store.pipe(select(selectCompositeProductRequiredItemPricesForConfiguration(stubCompositeProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice00 - stubDiscountAmount00) * stubOptionQty00,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice00 * stubOptionQty00),
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubOptionQty01,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubOptionQty01),
          },
        }});
      });
    });

    it('should compare the option totals instead of the unit prices when no configuration is provided', () => {
      const cheapestUnitPriceQty = 5;
      const priciestUnitPriceQty = 1;
      const product = {
        ...stubCompositeProduct,
        items: [
          {
            ...stubCompositeProduct.items[0],
            options: [
              {
                ...stubCompositeProduct.items[0].options[0],
                quantity: cheapestUnitPriceQty,
              },
              {
                ...stubCompositeProduct.items[0].options[1],
                quantity: priciestUnitPriceQty,
              },
            ],
          },
          ...stubCompositeProduct.items.slice(1),
        ],
      };
      store.dispatch(new DaffProductLoadSuccess({
        id: product.id,
        products: [product],
      }));

      const selector = store.pipe(select(selectCompositeProductRequiredItemPricesForConfiguration(stubCompositeProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * priciestUnitPriceQty,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * priciestUnitPriceQty),
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice00 - stubDiscountAmount00) * cheapestUnitPriceQty,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice00 * cheapestUnitPriceQty),
          },
        }});
      });
    });

    it('should return the expected price range when a partial configuration is provided', () => {
      const stubConfiguration: Dictionary<DaffCompositeConfigurationItem> = {
        [stubCompositeProduct.items[1].id]: {
          value: stubCompositeProduct.items[1].options[1].id,
          qty: stubQty1,
        },
      };
      const selector = store.pipe(select(selectCompositeProductRequiredItemPricesForConfiguration(stubCompositeProduct.id, stubConfiguration)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice00 - stubDiscountAmount00) * stubOptionQty00 +
						(stubPrice11 - stubDiscountAmount11) * stubQty1,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice00 * stubOptionQty00) + (stubPrice11 * stubQty1),
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubOptionQty01 +
						(stubPrice11 - stubDiscountAmount11) * stubQty1,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubOptionQty01) + (stubPrice11 * stubQty1),
          },
        }});
      });
    });

    it('should return the expected price range when a full configuration is provided', () => {
      const stubConfiguration: Dictionary<DaffCompositeConfigurationItem> = {
        [stubCompositeProduct.items[0].id]: {
          value: stubCompositeProduct.items[0].options[1].id,
          qty: stubQty0,
        },
        [stubCompositeProduct.items[1].id]: {
          value: stubCompositeProduct.items[1].options[1].id,
          qty: stubQty1,
        },
      };
      const selector = store.pipe(select(selectCompositeProductRequiredItemPricesForConfiguration(stubCompositeProduct.id, stubConfiguration)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubQty0 +
						(stubPrice11 - stubDiscountAmount11) * stubQty1,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubQty0) + (stubPrice11 * stubQty1),
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubQty0 +
						(stubPrice11 - stubDiscountAmount11) * stubQty1,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubQty0) + (stubPrice11 * stubQty1),
          },
        }});
      });
    });

    it('should return the expected price range when a configuration without quantities is provided', () => {
      const stubConfiguration: Dictionary<DaffCompositeConfigurationItem> = {
        [stubCompositeProduct.items[0].id]: {
          value: stubCompositeProduct.items[0].options[1].id,
        },
        [stubCompositeProduct.items[1].id]: {
          value: stubCompositeProduct.items[1].options[1].id,
        },
      };
      const selector = store.pipe(select(selectCompositeProductRequiredItemPricesForConfiguration(stubCompositeProduct.id, stubConfiguration)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						stubPrice01 - stubDiscountAmount01 +
						stubPrice11 - stubDiscountAmount11,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + stubPrice01 + stubPrice11,
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						stubPrice01 - stubDiscountAmount01 +
						stubPrice11 - stubDiscountAmount11,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + stubPrice01 + stubPrice11,
          },
        }});
      });
    });

    it('should return the expected price range when a configuration with only quantities is provided', () => {
      const stubConfiguration: Dictionary<DaffCompositeConfigurationItem> = {
        [stubCompositeProduct.items[0].id]: {
          qty: stubQty0,
        },
        [stubCompositeProduct.items[1].id]: {
          qty: stubQty1,
        },
      };
      const selector = store.pipe(select(selectCompositeProductRequiredItemPricesForConfiguration(stubCompositeProduct.id, stubConfiguration)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice00 - stubDiscountAmount00) * stubQty0,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice00 * stubQty0),
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubQty0,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubQty0),
          },
        }});
      });
    });
  });

  describe('selectCompositeProductOptionalItemPricesForConfiguration', () => {

    it('should return undefined when the product is not a composite product', () => {
      const selector = store.pipe(select(selectCompositeProductOptionalItemPricesForConfiguration(stubProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: undefined });
      });
    });

    it('should not emit when an unrelated piece of state changes', () => {
      const spy = jasmine.createSpy();
      const selector = store.pipe(select(selectCompositeProductOptionalItemPricesForConfiguration(stubCompositeProduct.id)));

      selector.subscribe(spy);

      store.dispatch(new DaffProductGridLoad());

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it(`should return the broadest price range for a composite product including optional items
				when no configuration is provided`, () => {
      const selector = store.pipe(select(selectCompositeProductOptionalItemPricesForConfiguration(stubCompositeProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice00 - stubDiscountAmount00) * stubOptionQty00,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice00 * stubOptionQty00),
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubOptionQty01 +
						(stubPrice11 - stubDiscountAmount11) * stubOptionQty11,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubOptionQty01) + (stubPrice11 * stubOptionQty11),
          },
        }});
      });
    });

    it(`should return the expected price range including optional items
				when a partial configuration is provided`, () => {
      const stubConfiguration: Dictionary<DaffCompositeConfigurationItem> = {
        [stubCompositeProduct.items[0].id]: {
          value: stubCompositeProduct.items[0].options[0].id,
          qty: stubQty0,
        },
      };
      const selector = store.pipe(select(selectCompositeProductOptionalItemPricesForConfiguration(stubCompositeProduct.id, stubConfiguration)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount + (stubPrice00 - stubDiscountAmount00) * stubQty0,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice00 * stubQty0),
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice00 - stubDiscountAmount00) * stubQty0 + (stubPrice11 - stubDiscountAmount11) * stubOptionQty11,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice00 * stubQty0) + (stubPrice11 * stubOptionQty11),
          },
        }});
      });
    });

    it(`should return the expected price range when a full configuration is provided`, () => {
      const stubConfiguration: Dictionary<DaffCompositeConfigurationItem> = {
        [stubCompositeProduct.items[0].id]: {
          value: stubCompositeProduct.items[0].options[1].id,
          qty: stubQty0,
        },
        [stubCompositeProduct.items[1].id]: {
          value: stubCompositeProduct.items[1].options[1].id,
          qty: stubQty1,
        },
      };
      const selector = store.pipe(select(selectCompositeProductOptionalItemPricesForConfiguration(stubCompositeProduct.id, stubConfiguration)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubQty0 +
						(stubPrice11 - stubDiscountAmount11) * stubQty1,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubQty0) + (stubPrice11 * stubQty1),
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubQty0 +
						(stubPrice11 - stubDiscountAmount11) * stubQty1,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubQty0) + (stubPrice11 * stubQty1),
          },
        }});
      });
    });

    it(`should return the expected price range when a configuration without quantities is provided`, () => {
      const stubConfiguration: Dictionary<DaffCompositeConfigurationItem> = {
        [stubCompositeProduct.items[0].id]: {
          value: stubCompositeProduct.items[0].options[1].id,
        },
        [stubCompositeProduct.items[1].id]: {
          value: stubCompositeProduct.items[1].options[1].id,
        },
      };
      const selector = store.pipe(select(selectCompositeProductOptionalItemPricesForConfiguration(stubCompositeProduct.id, stubConfiguration)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						stubPrice01 - stubDiscountAmount01 +
						stubPrice11 - stubDiscountAmount11,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + stubPrice01 + stubPrice11,
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						stubPrice01 - stubDiscountAmount01 +
						stubPrice11 - stubDiscountAmount11,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + stubPrice01 + stubPrice11,
          },
        }});
      });
    });

    it('should return the expected price range when a configuration with only quantities is provided', () => {
      const stubConfiguration: Dictionary<DaffCompositeConfigurationItem> = {
        [stubCompositeProduct.items[0].id]: {
          qty: stubQty0,
        },
        [stubCompositeProduct.items[1].id]: {
          qty: stubQty1,
        },
      };
      const selector = store.pipe(select(selectCompositeProductOptionalItemPricesForConfiguration(stubCompositeProduct.id, stubConfiguration)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice00 - stubDiscountAmount00) * stubQty0,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice00 * stubQty0),
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubQty0 + (stubPrice11 - stubDiscountAmount11) * stubQty1,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubQty0) + (stubPrice11 * stubQty1),
          },
        }});
      });
    });
  });

  describe('selectCompositeProductPricesAsCurrentlyConfigured', () => {

    it('should return undefined when the product is not a composite product', () => {
      const selector = store.pipe(select(selectCompositeProductPricesAsCurrentlyConfigured(stubProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: undefined });
      });
    });

    it('should not emit when an unrelated piece of state changes', () => {
      const spy = jasmine.createSpy();
      const selector = store.pipe(select(selectCompositeProductPricesAsCurrentlyConfigured(stubCompositeProduct.id)));

      selector.subscribe(spy);

      store.dispatch(new DaffProductGridLoad());

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should return the expected price range for the current configuration of the product in state', () => {
      store.dispatch(new DaffCompositeProductApplyOption(
        stubCompositeProduct.id,
				<string>stubCompositeProduct.items[0].id,
				stubCompositeProduct.items[0].options[1].id,
				stubQty0,
      ));
      store.dispatch(new DaffCompositeProductApplyOption(
        stubCompositeProduct.id,
				<string>stubCompositeProduct.items[1].id,
				stubCompositeProduct.items[1].options[1].id,
				stubQty1,
      ));

      const selector = store.pipe(select(selectCompositeProductPricesAsCurrentlyConfigured(stubCompositeProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubQty0 +
						(stubPrice11 - stubDiscountAmount11) * stubQty1,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubQty0) + (stubPrice11 * stubQty1),
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubQty0 +
						(stubPrice11 - stubDiscountAmount11) * stubQty1,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubQty0) + (stubPrice11 * stubQty1),
          },
        }});
      });
    });

    it('should return a price range according to the option quantities when a required item has no default option', () => {
      const product = {
        ...stubCompositeProduct,
        items: [
          {
            ...stubCompositeProduct.items[0],
            options: stubCompositeProduct.items[0].options.map(option => ({
              ...option,
              is_default: false,
            })),
          },
          ...stubCompositeProduct.items.slice(1),
        ],
      };
      store.dispatch(new DaffProductLoadSuccess({
        id: product.id,
        products: [product],
      }));

      const selector = store.pipe(select(selectCompositeProductPricesAsCurrentlyConfigured(stubCompositeProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice00 - stubDiscountAmount00) * stubOptionQty00,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice00 * stubOptionQty00),
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubOptionQty01,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubOptionQty01),
          },
        }});
      });
    });

    it('should return a price range that reflects the expected option quantity when the default item option is out of stock', () => {
      const product = {
        ...stubCompositeProduct,
        items: [
          {
            ...stubCompositeProduct.items[0],
            options: [
              {
                ...stubCompositeProduct.items[0].options[0],
                in_stock: false,
              },
              ...stubCompositeProduct.items[0].options.slice(1),
            ],
          },
          ...stubCompositeProduct.items.slice(1),
        ],
      };
      store.dispatch(new DaffProductLoadSuccess({
        id: product.id,
        products: [product],
      }));

      const selector = store.pipe(select(selectCompositeProductPricesAsCurrentlyConfigured(stubCompositeProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: {
          minPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice00 - stubDiscountAmount00) * stubOptionQty00,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice00 * stubOptionQty00),
          },
          maxPrice: {
            discountedPrice: stubCompositeProduct.price - stubCompositeProduct.discount.amount +
						(stubPrice01 - stubDiscountAmount01) * stubOptionQty00,
            discount: {
              amount: null,
              percent: null,
            },
            originalPrice: stubCompositeProduct.price + (stubPrice01 * stubOptionQty00),
          },
        }});
      });
    });
  });

  describe('selectCompositeProductDiscountAmount', () => {

    it('should return undefined when the product is not a composite product', () => {
      const selector = store.pipe(select(selectCompositeProductDiscountAmount(stubProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: undefined });
      });
    });

    it('should not emit when an unrelated piece of state changes', () => {
      const spy = jasmine.createSpy();
      const selector = store.pipe(select(selectCompositeProductDiscountAmount(stubCompositeProduct.id)));

      selector.subscribe(spy);

      store.dispatch(new DaffProductGridLoad());

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not throw an error when optional items are not provided', () => {
      const product = {
        ...stubCompositeProduct,
        items: [
          {
            ...stubCompositeProduct.items[0],
            required: false,
            options: [
              {
                ...stubCompositeProduct.items[0].options[0],
                is_default: false,
              },
              {
                ...stubCompositeProduct.items[0].options[1],
                is_default: false,
              },
            ],
          },
          ...stubCompositeProduct.items.slice(1),
        ],
      };
      store.dispatch(new DaffProductLoadSuccess({
        id: product.id,
        products: [product],
      }));
      const selector = store.pipe(select(selectCompositeProductDiscountAmount(stubCompositeProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: stubCompositeProduct.discount.amount });
      });
    });

    it('should return undefined when required options are not chosen', () => {
      const product = {
        ...stubCompositeProduct,
        items: [
          {
            ...stubCompositeProduct.items[0],
            required: true,
            options: [
              {
                ...stubCompositeProduct.items[0].options[0],
                is_default: false,
              },
              {
                ...stubCompositeProduct.items[0].options[1],
                is_default: false,
              },
            ],
          },
          ...stubCompositeProduct.items.slice(1),
        ],
      };
      store.dispatch(new DaffProductLoadSuccess({
        id: product.id,
        products: [product],
      }));
      const selector = store.pipe(select(selectCompositeProductDiscountAmount(stubCompositeProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: undefined });
      });
    });

    it('should return the discount amount when all required options are chosen', () => {
      const product = {
        ...stubCompositeProduct,
        items: [
          {
            ...stubCompositeProduct.items[0],
            required: true,
            options: [
              {
                ...stubCompositeProduct.items[0].options[0],
                quantity: 1,
                is_default: true,
              },
              {
                ...stubCompositeProduct.items[0].options[1],
                is_default: false,
              },
            ],
          },
        ],
      };
      store.dispatch(new DaffProductLoadSuccess({
        id: product.id,
        products: [product],
      }));

      const selector = store.pipe(select(selectCompositeProductDiscountAmount(stubCompositeProduct.id)));
      const expectedDiscountAmount = daffAdd(stubCompositeProduct.discount.amount, stubCompositeProduct.items[0].options[0].discount.amount);
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: expectedDiscountAmount });
      });
    });
  });

  describe('selectCompositeProductDiscountPercent', () => {

    it('should return undefined when the product is not a composite product', () => {
      const selector = store.pipe(select(selectCompositeProductDiscountPercent(stubProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: undefined });
      });
    });

    it('should not emit when an unrelated piece of state changes', () => {
      const spy = jasmine.createSpy();
      const selector = store.pipe(select(selectCompositeProductDiscountPercent(stubCompositeProduct.id)));

      selector.subscribe(spy);

      store.dispatch(new DaffProductGridLoad());

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should return undefined when required options are not chosen', () => {
      const product = {
        ...stubCompositeProduct,
        items: [
          {
            ...stubCompositeProduct.items[0],
            required: true,
            options: [
              {
                ...stubCompositeProduct.items[0].options[0],
                is_default: false,
              },
              {
                ...stubCompositeProduct.items[0].options[1],
                is_default: false,
              },
            ],
          },
          ...stubCompositeProduct.items.slice(1),
        ],
      };
      store.dispatch(new DaffProductLoadSuccess({
        id: product.id,
        products: [product],
      }));
      const selector = store.pipe(select(selectCompositeProductDiscountPercent(stubCompositeProduct.id)));
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: undefined });
      });
    });

    it('should return a percent discount when all required options are chosen', () => {
      const product = {
        ...stubCompositeProduct,
        items: [
          {
            ...stubCompositeProduct.items[0],
            required: true,
            options: [
              {
                ...stubCompositeProduct.items[0].options[0],
                quantity: 1,
                is_default: true,
              },
              {
                ...stubCompositeProduct.items[0].options[1],
                is_default: false,
              },
            ],
          },
        ],
      };
      store.dispatch(new DaffProductLoadSuccess({
        id: product.id,
        products: [product],
      }));

      const selector = store.pipe(select(selectCompositeProductDiscountPercent(stubCompositeProduct.id)));
      const totalOriginalPrice = daffAdd(stubCompositeProduct.price, stubCompositeProduct.items[0].options[0].price);
      const primaryProductDiscountedPrice = daffSubtract(stubCompositeProduct.price, stubCompositeProduct.discount.amount);
      const selectedOptionDiscountedPrice = daffSubtract(stubCompositeProduct.items[0].options[0].price, stubCompositeProduct.items[0].options[0].discount.amount);
      const totalDiscountedPrice = daffAdd(primaryProductDiscountedPrice, selectedOptionDiscountedPrice);
      const expectedDiscountPercent = daffMultiply(daffDivide(daffSubtract(totalOriginalPrice, totalDiscountedPrice), totalOriginalPrice), 100);
      testScheduler.run(({ expectObservable }) => {
        expectObservable(selector).toBe('a', { a: expectedDiscountPercent });
      });
    });
  });
});
