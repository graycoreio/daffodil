import { Observable } from 'rxjs';

import { DaffStoreFacade } from '@daffodil/core/state';
import { DaffPersonalizedOrder } from '@daffodil/order-personalization';
import { DaffAppliedPersonalization } from '@daffodil/product-personalization';

/**
 * Exposes the personalization of ordered items.
 */
export interface DaffOrderPersonalizationFacadeInterface extends DaffStoreFacade<any> {
  /**
   * The personalization of each of the order's items, in item order.
   */
  getItemsPersonalization(orderId: DaffPersonalizedOrder['id']): Observable<Array<Array<DaffAppliedPersonalization>>>;
  /**
   * The personalization of the order item at the given position.
   */
  getItemPersonalization(orderId: DaffPersonalizedOrder['id'], itemIndex: number): Observable<Array<DaffAppliedPersonalization>>;
  /**
   * Whether any of the order's items are personalized.
   */
  hasPersonalization(orderId: DaffPersonalizedOrder['id']): Observable<boolean>;
}
