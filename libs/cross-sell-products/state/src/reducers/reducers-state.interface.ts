import { DaffCartStateRootSlice } from '@daffodil/cart/state';
import { DaffProduct } from '@daffodil/product';
import { DaffProductStateRootSlice } from '@daffodil/product/state';

import { DaffCrossSellProductsReducerState } from './cross-sell-products/reducer-state.interface';
import { DAFF_CROSS_SELL_PRODUCTS_STORE_FEATURE_KEY } from './store-feature-key';

/**
 * Interface for the redux store of the cross-sell product feature area.
 */
export interface DaffCrossSellProductsReducersState {
  crossSellProducts: DaffCrossSellProductsReducerState;
}

/**
 * The footprint of the cross-sell product feature in the root state.
 */
export interface DaffCrossSellProductStateRootSlice<T extends DaffProduct = DaffProduct> extends DaffProductStateRootSlice<T>, DaffCartStateRootSlice {
  [DAFF_CROSS_SELL_PRODUCTS_STORE_FEATURE_KEY]: DaffCrossSellProductsReducersState;
}
