import {
  createSelector,
  defaultMemoize,
  MemoizedSelector,
} from '@ngrx/store';

import { DaffProduct } from '@daffodil/product';
import { getDaffProductEntitiesSelectors } from '@daffodil/product/state';
import {
  DaffPersonalizableProduct,
  DaffPersonalizationOptionBase,
  DaffPersonalizationValues,
} from '@daffodil/product-personalization';

import { getDaffProductPersonalizationFeatureSelector } from './feature.selector';
import { DaffProductPersonalizationStateRootSlice } from '../reducers/reducers-state.interface';

export interface DaffProductPersonalizationMemoizedSelectors<T extends DaffProduct = DaffProduct> {
  /**
   * Selects the values the shopper has entered for a product's personalization options, keyed by option ID.
   */
  selectProductPersonalizationValues: (id: T['id']) => MemoizedSelector<DaffProductPersonalizationStateRootSlice<T>, DaffPersonalizationValues>;
  /**
   * Selects a product's personalization options. Empty when the product is not loaded or has no options.
   */
  selectProductPersonalizationOptions: (id: T['id']) => MemoizedSelector<DaffProductPersonalizationStateRootSlice<T>, Array<DaffPersonalizationOptionBase>>;
  /**
   * Selects the price that percentage surcharges are based on: the product's price minus its discount.
   */
  selectProductPersonalizationBasePrice: (id: T['id']) => MemoizedSelector<DaffProductPersonalizationStateRootSlice<T>, number>;
}

const EMPTY_VALUES: DaffPersonalizationValues = {};
const EMPTY_OPTIONS: Array<DaffPersonalizationOptionBase> = [];

const createSelectors = <T extends DaffProduct>(): DaffProductPersonalizationMemoizedSelectors<T> => {
  const { selectProductPersonalizationState } = getDaffProductPersonalizationFeatureSelector();
  const { selectProduct } = getDaffProductEntitiesSelectors<T>();

  const selectProductPersonalizationValues = defaultMemoize((id: T['id']) => createSelector(
    selectProductPersonalizationState,
    (state) => state.productPersonalizations.entities[id]?.values ?? EMPTY_VALUES,
  )).memoized;

  const selectProductPersonalizationOptions = defaultMemoize((id: T['id']) => createSelector(
    selectProduct(id),
    (product: T) => (<DaffPersonalizableProduct<DaffPersonalizationOptionBase>><unknown>product)?.personalization ?? EMPTY_OPTIONS,
  )).memoized;

  const selectProductPersonalizationBasePrice = defaultMemoize((id: T['id']) => createSelector(
    selectProduct(id),
    (product: T) => (product?.price ?? 0) - (product?.discount?.amount ?? 0),
  )).memoized;

  return {
    selectProductPersonalizationValues,
    selectProductPersonalizationOptions,
    selectProductPersonalizationBasePrice,
  };
};

/**
 * Returns the product personalization selectors.
 */
export const getDaffProductPersonalizationSelectors: <T extends DaffProduct>() => DaffProductPersonalizationMemoizedSelectors<T> =
  defaultMemoize(<T extends DaffProduct>() => createSelectors<T>()).memoized;
