import {
  Action,
  ActionReducer,
  MetaReducer,
} from '@ngrx/store';

import {
  DaffCartReducersState,
  DaffCartRetrievalAction,
  DaffCartRetrievalActionInjection,
  daffCartRetrievalGetResponse,
} from '@daffodil/cart/state';
import { DaffCartWithCrossSellProducts } from '@daffodil/cross-sell-products';
import {
  daffProductEntitiesAdapter,
  DaffProductReducersState,
} from '@daffodil/product/state';


/**
 * A meta reducer that ingests the cross sell products on the cart
 * and adds them to product entities state.
 */
export function daffCrossSellProductEntitiesMetaReducerFactory<T extends DaffProductReducersState = DaffProductReducersState>(retrievalActions: Array<DaffCartRetrievalActionInjection>): MetaReducer<T, Action<string>> {
  return (reducer: ActionReducer<T, Action<string>>): ActionReducer<T, Action<string>> => (state: T | undefined, action: Action<string>) => {
    const cart = daffCartRetrievalGetResponse<DaffCartWithCrossSellProducts>(action, retrievalActions);
    if (state && cart && cart.crossSells) {
      const adapter = daffProductEntitiesAdapter();
      return reducer(
        {
          ...state,
          products: adapter.upsertMany(cart.crossSells, state.products),
        },
        action,
      );
    } else {
      return reducer(state, action);
    }
  };
}

/**
 * A meta reducer that removes the cross-sell products from the cart before the cart reducers store it,
 * so that the products are only stored in the product entities.
 * It does not change the action that was dispatched.
 *
 * A retrieval action that needs a transform to get its cart is passed on as it is.
 */
export function daffCrossSellProductsCartMetaReducerFactory<T extends DaffCartReducersState = DaffCartReducersState>(retrievalActions: Array<DaffCartRetrievalActionInjection>): MetaReducer<T, Action<string>> {
  return (reducer: ActionReducer<T, Action<string>>): ActionReducer<T, Action<string>> => (state: T | undefined, action: Action<string>) => {
    const injection = retrievalActions.find(({ type }) => type === action.type);
    const payload = (<DaffCartRetrievalAction<DaffCartWithCrossSellProducts>>action).payload;
    if (injection && !('transform' in injection) && payload?.crossSells) {
      const { crossSells, ...cart } = payload;
      return reducer(state, <DaffCartRetrievalAction>{ ...action, payload: cart });
    }
    return reducer(state, action);
  };
}
