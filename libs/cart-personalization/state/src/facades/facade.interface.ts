import { Observable } from 'rxjs';

import { DaffCartItem } from '@daffodil/cart';
import { DaffStoreFacade } from '@daffodil/core/state';
import { DaffAppliedPersonalization } from '@daffodil/product-personalization';

/**
 * Exposes the personalization of cart items.
 */
export interface DaffCartPersonalizationFacadeInterface extends DaffStoreFacade<any> {
  /**
   * The personalization of a cart item.
   */
  getItemPersonalization(itemId: DaffCartItem['id']): Observable<Array<DaffAppliedPersonalization>>;
  /**
   * Whether a cart item has any personalization.
   */
  isItemPersonalized(itemId: DaffCartItem['id']): Observable<boolean>;
}
