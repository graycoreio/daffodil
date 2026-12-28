import { ID } from '@daffodil/core';

/**
 * An interface describing cross-sell product redux state.
 * Stores the IDs of the cross-sell products of the cart.
 */
export interface DaffCrossSellProductsReducerState {
  /**
   * The cross-sell product IDs.
   */
  crossSellProductIds: ID[];
}
