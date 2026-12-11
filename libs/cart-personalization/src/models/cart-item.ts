import { DaffCartItem } from '@daffodil/cart';
import { DaffAppliedPersonalization } from '@daffodil/product-personalization';

/**
 * A cart item with the personalization the shopper applied.
 * Items without personalization have an empty `personalization` array.
 */
export interface DaffPersonalizedCartItem extends DaffCartItem {
  personalization: Array<DaffAppliedPersonalization>;
}
