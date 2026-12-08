import {
  createSelector,
  defaultMemoize,
  MemoizedSelector,
} from '@ngrx/store';

import { DaffCartItem } from '@daffodil/cart';
import {
  DaffCartStateRootSlice,
  getDaffCartSelectors,
} from '@daffodil/cart/state';
import {
  DaffPersonalizedCart,
  DaffPersonalizedCartItem,
} from '@daffodil/cart-personalization';
import { DaffAppliedPersonalization } from '@daffodil/product-personalization';

export interface DaffCartPersonalizationMemoizedSelectors {
  /**
   * Selects the personalization of a cart item. Empty when the item is not personalized or not in the cart.
   */
  selectCartItemPersonalization: (itemId: DaffCartItem['id']) => MemoizedSelector<DaffCartStateRootSlice<DaffPersonalizedCart>, Array<DaffAppliedPersonalization>>;
  /**
   * Selects whether a cart item has any personalization.
   */
  selectCartItemIsPersonalized: (itemId: DaffCartItem['id']) => MemoizedSelector<DaffCartStateRootSlice<DaffPersonalizedCart>, boolean>;
}

const EMPTY: Array<DaffAppliedPersonalization> = [];

const createSelectors = (): DaffCartPersonalizationMemoizedSelectors => {
  const { selectCartItem } = getDaffCartSelectors<DaffPersonalizedCart>();

  const selectCartItemPersonalization = defaultMemoize((itemId: DaffCartItem['id']) => createSelector(
    selectCartItem(itemId),
    (item: DaffPersonalizedCartItem) => item?.personalization ?? EMPTY,
  )).memoized;

  const selectCartItemIsPersonalized = defaultMemoize((itemId: DaffCartItem['id']) => createSelector(
    selectCartItemPersonalization(itemId),
    (personalization: Array<DaffAppliedPersonalization>) => personalization.length > 0,
  )).memoized;

  return {
    selectCartItemPersonalization,
    selectCartItemIsPersonalized,
  };
};

/**
 * Returns the cart personalization selectors.
 */
export const getDaffCartPersonalizationSelectors: () => DaffCartPersonalizationMemoizedSelectors = defaultMemoize(createSelectors).memoized;
