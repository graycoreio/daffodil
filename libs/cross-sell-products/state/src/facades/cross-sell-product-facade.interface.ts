import { Action } from '@ngrx/store';
import { Observable } from 'rxjs';

import { DaffStoreFacade } from '@daffodil/core/state';
import { DaffProduct } from '@daffodil/product';

/**
 * A facade for getting the cross-sell products of the cart.
 */
export interface DaffCrossSellProductsFacadeInterface extends DaffStoreFacade<Action> {
  /**
   * The cross-sell products of the cart.
   */
  crossSellProducts$: Observable<DaffProduct[]>;
}
