import {
  createSelector,
  defaultMemoize,
  MemoizedSelector,
} from '@ngrx/store';

import {
  DaffOrderStateRootSlice,
  getDaffOrderSelectors,
} from '@daffodil/order/state';
import {
  DaffPersonalizedOrder,
  DaffPersonalizedOrderItem,
} from '@daffodil/order-personalization';
import { DaffAppliedPersonalization } from '@daffodil/product-personalization';

export interface DaffOrderPersonalizationMemoizedSelectors {
  /**
   * Selects the personalization of each of an order's items, in item order.
   * Items are matched by position because some platforms do not report order item IDs.
   */
  selectOrderItemsPersonalization: (orderId: DaffPersonalizedOrder['id']) => MemoizedSelector<DaffOrderStateRootSlice<DaffPersonalizedOrder>, Array<Array<DaffAppliedPersonalization>>>;
  /**
   * Selects whether any of an order's items are personalized.
   */
  selectOrderHasPersonalization: (orderId: DaffPersonalizedOrder['id']) => MemoizedSelector<DaffOrderStateRootSlice<DaffPersonalizedOrder>, boolean>;
}

const EMPTY: Array<Array<DaffAppliedPersonalization>> = [];

const createSelectors = (): DaffOrderPersonalizationMemoizedSelectors => {
  const { selectOrder } = getDaffOrderSelectors<DaffPersonalizedOrder>();

  const selectOrderItemsPersonalization = defaultMemoize((orderId: DaffPersonalizedOrder['id']) => createSelector(
    selectOrder(orderId),
    (order: DaffPersonalizedOrder) => order?.items?.map((item: DaffPersonalizedOrderItem) => item.personalization ?? []) ?? EMPTY,
  )).memoized;

  const selectOrderHasPersonalization = defaultMemoize((orderId: DaffPersonalizedOrder['id']) => createSelector(
    selectOrderItemsPersonalization(orderId),
    (items: Array<Array<DaffAppliedPersonalization>>) => items.some((personalization) => personalization.length > 0),
  )).memoized;

  return {
    selectOrderItemsPersonalization,
    selectOrderHasPersonalization,
  };
};

/**
 * Returns the order personalization selectors.
 */
export const getDaffOrderPersonalizationSelectors: () => DaffOrderPersonalizationMemoizedSelectors = defaultMemoize(createSelectors).memoized;
