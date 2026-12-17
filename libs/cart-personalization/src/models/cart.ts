import { DaffCart } from '@daffodil/cart';

import { DaffPersonalizedCartItem } from './cart-item';

/**
 * A cart whose items carry their personalization.
 */
export interface DaffPersonalizedCart extends DaffCart {
  items: Array<DaffPersonalizedCartItem>;
}
