import {
  createFeatureSelector,
  MemoizedSelector,
  defaultMemoize,
} from '@ngrx/store';

import { DaffProduct } from '@daffodil/product';

import {
  DaffCrossSellProductsReducersState,
  DaffCrossSellProductStateRootSlice,
} from '../reducers/reducers-state.interface';
import { DAFF_CROSS_SELL_PRODUCTS_STORE_FEATURE_KEY } from '../reducers/store-feature-key';

/**
 * An interface for the entire cross-sell products feature state.
 */
export interface DaffCrossSellProductsFeatureMemoizedSelector<T extends DaffProduct = DaffProduct> {
  /**
   * Selects the state of the cross-sell products feature area.
   */
  selectCrossSellProductsState: MemoizedSelector<DaffCrossSellProductStateRootSlice<T>, DaffCrossSellProductsReducersState>;
}

/**
 * A function that returns a selector for the entire cross-sell products feature state.
 */
export const getDaffCrossSellProductsFeatureSelector: <T extends DaffProduct>() => DaffCrossSellProductsFeatureMemoizedSelector<T> = defaultMemoize(<T extends DaffProduct>() => ({ selectCrossSellProductsState: createFeatureSelector<DaffCrossSellProductsReducersState>(DAFF_CROSS_SELL_PRODUCTS_STORE_FEATURE_KEY) })).memoized;
