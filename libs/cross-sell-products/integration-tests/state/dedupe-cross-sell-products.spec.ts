import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import {
  provideStore,
  Store,
} from '@ngrx/store';

import { provideDaffCartTestingDriver } from '@daffodil/cart/driver/testing';
import {
  DAFF_CART_STORE_FEATURE_KEY ,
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
import { provideDaffProductState } from '@daffodil/product/state';

describe('@daffodil/cross-sell-products/state | Deduping CrossSell Products Only from Product Reducers', () => {
  let store: Store<DaffCrossSellProductStateRootSlice>;
  let cart: DaffCartWithCrossSellProducts;
  let crossSellProductFactory: DaffCartWithCrossSellProductsFactory;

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

    cart = crossSellProductFactory.create();
  });

  describe('when the cart is loaded with cross-sell products', () => {
    beforeEach(() => {
      store.dispatch(new DaffResolveCartSuccess(cart));
    });

    it('should not store nested cross-sell products in cart state', done => {
      store.subscribe((state) => {
        expect((<Partial<DaffCartWithCrossSellProducts>>state[DAFF_CART_STORE_FEATURE_KEY].cart.cart).crossSells).toBeFalsy();
        done();
      });
    });
  });
});
