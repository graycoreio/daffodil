import { createSelector } from '@ngrx/store';

import { getDaffCartSelectors } from '@daffodil/cart/state';
// loads the `crossSells` field that `@daffodil/cross-sell-products` adds to `DaffCart`
// eslint-disable-next-line import/no-unassigned-import
import '@daffodil/cross-sell-products';

const { selectCartValue } = getDaffCartSelectors();

/**
 * Selects the cross-sell products of the cart.
 * It is an empty list when the cart has none.
 */
export const selectCrossSellProducts = createSelector(
  selectCartValue,
  (cart) => cart.crossSells ?? [],
);
