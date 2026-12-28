import {
  Action,
  ActionReducer,
} from '@ngrx/store';

import {
  DaffCartRetrievalActionInjection,
  daffCartRetrievalGetResponse,
} from '@daffodil/cart/state';
import { DaffCartWithCrossSellProducts } from '@daffodil/cross-sell-products';

import { DaffCrossSellProductsReducerState } from './reducer-state.interface';

/**
 * Initial values of the cross-sell product state.
 */
export const daffCrossSellProductsInitialState: DaffCrossSellProductsReducerState = {
  crossSellProductIds: [],
};

/**
 * Creates a reducer that stores the IDs of the cross-sell products of the cart.
 * It replaces the IDs each time a cart retrieval action returns a cart that has cross-sell products.
 * A cart without the `crossSells` field, such as a part of a cart, leaves the IDs as they are.
 */
export function daffCrossSellProductsReducerFactory(retrievalActions: Array<DaffCartRetrievalActionInjection>): ActionReducer<DaffCrossSellProductsReducerState, Action> {
  return (state = daffCrossSellProductsInitialState, action) => {
    const cart = daffCartRetrievalGetResponse<DaffCartWithCrossSellProducts>(action, retrievalActions);
    if (cart?.crossSells) {
      return {
        ...state,
        crossSellProductIds: cart.crossSells.map(({ id }) => id),
      };
    }
    return state;
  };
}
