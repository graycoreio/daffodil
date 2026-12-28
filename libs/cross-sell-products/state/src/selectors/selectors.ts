import { createSelector } from '@ngrx/store';

import { DaffCart } from '@daffodil/cart';
import { getDaffCartSelectors } from '@daffodil/cart/state';
import { DaffCartCrossSellProducts } from '@daffodil/cross-sell-products';

const { selectCartValue } = getDaffCartSelectors();

/**
 * Selects the cross-sell products of the cart.
 * It is an empty list when the cart has none.
 */
export const selectCrossSellProducts = createSelector(
  selectCartValue,
  (cart: DaffCart & DaffCartCrossSellProducts) => cart.crossSells ?? [],
);
