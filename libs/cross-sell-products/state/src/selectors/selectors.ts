import { createSelector } from '@ngrx/store';

import { getDaffCartSelectors } from '@daffodil/cart/state';

const { selectCartValue } = getDaffCartSelectors();

/**
 * Selects the cross-sell products of the cart.
 * It is an empty list when the cart has none.
 */
export const selectCrossSellProducts = createSelector(
  selectCartValue,
  (cart) => cart.crossSells ?? [],
);
