import { DaffOrder } from '@daffodil/order';

import { DaffPersonalizedOrderItem } from './order-item';

/**
 * An order whose items carry their personalization.
 */
export interface DaffPersonalizedOrder extends DaffOrder {
  items: Array<DaffPersonalizedOrderItem>;
}
