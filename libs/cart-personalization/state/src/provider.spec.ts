import { TestBed } from '@angular/core/testing';
import {
  META_REDUCERS,
  provideStore,
  Store,
} from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import { provideDaffCartTestingDriver } from '@daffodil/cart/driver/testing';
import {
  DAFF_CART_STORE_FEATURE_KEY,
  DaffCartItemAdd,
  DaffCartLoadSuccess,
  provideDaffCartState,
} from '@daffodil/cart/state';
import { DaffCartFactory } from '@daffodil/cart/testing';
import { DaffPersonalizedCart } from '@daffodil/cart-personalization';
import { DaffPersonalizedCartItemFactory } from '@daffodil/cart-personalization/testing';
import { DAFF_PRODUCT_STORE_FEATURE_KEY } from '@daffodil/product/state';
import {
  DAFF_PERSONALIZATION_BUILT_IN_TYPES,
  DaffPersonalizationOptionType,
  provideDaffPersonalizationTypes,
} from '@daffodil/product-personalization';

import { DaffCartPersonalizationFacade } from './facades/public_api';
import { provideDaffCartPersonalizationState } from './provider';

describe('@daffodil/cart-personalization/state | provideDaffCartPersonalizationState', () => {
  let store: Store;
  let facade: DaffCartPersonalizationFacade;
  let cart: DaffPersonalizedCart;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideDaffCartTestingDriver(),
        provideDaffCartState(),
        provideDaffCartPersonalizationState(),
        ...provideDaffPersonalizationTypes(...DAFF_PERSONALIZATION_BUILT_IN_TYPES),
      ],
    });

    store = TestBed.inject(Store);
    facade = TestBed.inject(DaffCartPersonalizationFacade);
    cart = {
      ...TestBed.inject(DaffCartFactory).create(),
      items: [
        TestBed.inject(DaffPersonalizedCartItemFactory).create(),
        TestBed.inject(DaffPersonalizedCartItemFactory).create({ personalization: []}),
      ],
    };
    store.dispatch(new DaffCartLoadSuccess(cart));
  });

  it('should select the personalization of a cart item', async () => {
    expect(await firstValueFrom(facade.getItemPersonalization(cart.items[0].id))).toEqual(cart.items[0].personalization);
    expect(await firstValueFrom(facade.isItemPersonalized(cart.items[0].id))).toBeTrue();
    expect(await firstValueFrom(facade.isItemPersonalized(cart.items[1].id))).toBeFalse();
  });

  it('should register the pending add meta reducer as a root meta reducer, along with NgRx\'s own', () => {
    // NgRx registers its runtime check meta reducers first
    expect(TestBed.inject(META_REDUCERS).length).toBeGreaterThan(1);
  });

  it('should use the registered personalization types in the pending add meta reducer', () => {
    const metaReducer = TestBed.inject(META_REDUCERS).at(-1);
    const state: any = {
      [DAFF_CART_STORE_FEATURE_KEY]: { cartItems: { ids: ['placeholder'], entities: { placeholder: { id: 'placeholder' }}}},
      [DAFF_PRODUCT_STORE_FEATURE_KEY]: {
        products: {
          entities: {
            product: {
              id: 'product',
              price: 10,
              personalization: [{ id: 'engraving', type: DaffPersonalizationOptionType.Text, label: 'Engraving', required: false, sortOrder: 1, multiline: false }],
            },
          },
        },
      },
    };

    const result = metaReducer((s) => s)(state, new DaffCartItemAdd(<any>{
      productId: 'product',
      qty: 1,
      personalization: [{ optionId: 'engraving', type: DaffPersonalizationOptionType.Text, value: 'Ada' }],
    }, 'placeholder'));

    expect(result[DAFF_CART_STORE_FEATURE_KEY].cartItems.entities['placeholder'].personalization).toEqual([{
      optionId: 'engraving',
      label: 'Engraving',
      values: [{ id: null, label: 'Ada' }],
    }]);
  });
});
