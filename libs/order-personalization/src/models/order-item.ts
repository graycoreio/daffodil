import { DaffOrderItem } from '@daffodil/order';
import { DaffAppliedPersonalization } from '@daffodil/product-personalization';

/**
 * An order item with the personalization the shopper ordered.
 * Items without personalization have an empty `personalization` array.
 */
export interface DaffPersonalizedOrderItem extends DaffOrderItem {
  personalization: Array<DaffAppliedPersonalization>;
}
