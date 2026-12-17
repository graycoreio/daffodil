import { TestBed } from '@angular/core/testing';
import {
  combineReducers,
  provideStore,
  Store,
} from '@ngrx/store';
import { cold } from 'jasmine-marbles';

import {
  DAFF_CART_STORE_FEATURE_KEY,
  DaffCartItemListSuccess,
  daffCartReducers,
  DaffCartStateRootSlice,
} from '@daffodil/cart/state';
import {
  DaffPersonalizedCart,
  DaffPersonalizedCartItem,
} from '@daffodil/cart-personalization';
import { DaffPersonalizedCartItemFactory } from '@daffodil/cart-personalization/testing';

import { getDaffCartPersonalizationSelectors } from './cart-personalization.selectors';

describe('@daffodil/cart-personalization/state | getDaffCartPersonalizationSelectors', () => {
  let store: Store<DaffCartStateRootSlice<DaffPersonalizedCart>>;
  let personalizedItem: DaffPersonalizedCartItem;
  let plainItem: DaffPersonalizedCartItem;
  let legacyItem: DaffPersonalizedCartItem;
  const {
    selectCartItemPersonalization,
    selectCartItemIsPersonalized,
  } = getDaffCartPersonalizationSelectors();

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore({
          [DAFF_CART_STORE_FEATURE_KEY]: combineReducers(daffCartReducers),
        }),
      ],
    });

    store = TestBed.inject(Store);

    const itemFactory = TestBed.inject(DaffPersonalizedCartItemFactory);
    personalizedItem = itemFactory.create();
    plainItem = itemFactory.create({ personalization: []});
    // an item loaded without the personalization driver extension
    legacyItem = itemFactory.create();
    delete legacyItem.personalization;

    store.dispatch(new DaffCartItemListSuccess([personalizedItem, plainItem, legacyItem]));
  });

  it('should return the same selectors on every call', () => {
    expect(getDaffCartPersonalizationSelectors()).toBe(getDaffCartPersonalizationSelectors());
  });

  describe('selectCartItemPersonalization', () => {
    it('should select the personalization of the cart item', () => {
      const expected = cold('a', { a: personalizedItem.personalization });

      expect(store.select(selectCartItemPersonalization(personalizedItem.id))).toBeObservable(expected);
    });

    it('should select an empty list for an item without personalization', () => {
      const expected = cold('a', { a: []});

      expect(store.select(selectCartItemPersonalization(plainItem.id))).toBeObservable(expected);
    });

    it('should select an empty list for an item with no personalization field', () => {
      const expected = cold('a', { a: []});

      expect(store.select(selectCartItemPersonalization(legacyItem.id))).toBeObservable(expected);
    });

    it('should select an empty list for an item that is not in the cart', () => {
      const expected = cold('a', { a: []});

      expect(store.select(selectCartItemPersonalization('unknown'))).toBeObservable(expected);
    });
  });

  describe('selectCartItemIsPersonalized', () => {
    it('should be true for an item with personalization', () => {
      const expected = cold('a', { a: true });

      expect(store.select(selectCartItemIsPersonalized(personalizedItem.id))).toBeObservable(expected);
    });

    it('should be false for an item without personalization', () => {
      const expected = cold('a', { a: false });

      expect(store.select(selectCartItemIsPersonalized(plainItem.id))).toBeObservable(expected);
    });

    it('should be false for an item that is not in the cart', () => {
      const expected = cold('a', { a: false });

      expect(store.select(selectCartItemIsPersonalized('unknown'))).toBeObservable(expected);
    });
  });
});
