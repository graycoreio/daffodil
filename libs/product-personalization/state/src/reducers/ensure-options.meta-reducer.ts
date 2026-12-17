import { ActionReducer } from '@ngrx/store';

import {
  DaffProductActions,
  DaffProductActionTypes,
  DaffProductGridActions,
  DaffProductGridActionTypes,
  DaffProductGridLoadSuccess,
  DaffProductLoadSuccess,
  DaffProductPageActions,
  DaffProductPageActionTypes,
  DaffProductPageLoadSuccess,
  DaffProductReducersState,
} from '@daffodil/product/state';
import { DaffPersonalizableProduct } from '@daffodil/product-personalization';

import { daffProductPersonalizationEnsureOptions } from '../helpers/public_api';

type Reducer = ActionReducer<
  DaffProductReducersState<DaffPersonalizableProduct>,
  DaffProductActions<DaffPersonalizableProduct> | DaffProductPageActions<DaffPersonalizableProduct> | DaffProductGridActions<DaffPersonalizableProduct>
>;

/**
 * A product meta reducer that keeps a product's personalization options when a product preview without them is loaded.
 */
export function daffProductPersonalizationEnsureOptionsMetaReducer(reducer: Reducer): Reducer {
  return (state, action) => {
    switch (action.type) {
      case DaffProductPageActionTypes.ProductPageLoadSuccessAction:
        return reducer(state, new DaffProductPageLoadSuccess({
          ...action.payload,
          products: daffProductPersonalizationEnsureOptions(state, action.payload.products),
        }));

      case DaffProductActionTypes.ProductLoadSuccessAction:
        return reducer(state, new DaffProductLoadSuccess({
          ...action.payload,
          products: daffProductPersonalizationEnsureOptions(state, action.payload.products),
        }));

      case DaffProductGridActionTypes.ProductGridLoadSuccessAction:
        return reducer(state, new DaffProductGridLoadSuccess(daffProductPersonalizationEnsureOptions(state, action.payload)));

      default:
        return reducer(state, action);
    }
  };
}
