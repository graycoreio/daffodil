import {
  createFeatureSelector,
  createSelector,
} from '@ngrx/store';

import { getDaffProductSelectors } from '@daffodil/product/state';

import { DaffCrossSellProductsReducersState } from '../reducers/reducers-state.interface';
import { DAFF_CROSS_SELL_PRODUCTS_STORE_FEATURE_KEY } from '../reducers/store-feature-key';

const { selectProductEntities } = getDaffProductSelectors();

/**
 * Selects the state of the cross-sell products feature area.
 */
export const selectCrossSellProductsState = createFeatureSelector<DaffCrossSellProductsReducersState>(DAFF_CROSS_SELL_PRODUCTS_STORE_FEATURE_KEY);

/**
 * Selects the IDs of the cross-sell products of the cart.
 */
export const selectCrossSellProductIds = createSelector(
  selectCrossSellProductsState,
  (state) => state.crossSellProducts.crossSellProductIds,
);

/**
 * Selects the cross-sell products of the cart.
 * It leaves out an ID that has no product in the product entities.
 */
export const selectCrossSellProducts = createSelector(
  selectCrossSellProductIds,
  selectProductEntities,
  (ids, entities) => ids.flatMap((id) => entities[id] ?? []),
);
