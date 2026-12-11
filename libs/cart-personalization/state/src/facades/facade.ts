import { Injectable } from '@angular/core';
import {
  Action,
  Store,
} from '@ngrx/store';
import { Observable } from 'rxjs';

import { DaffCartItem } from '@daffodil/cart';
import { DaffCartStateRootSlice } from '@daffodil/cart/state';
import { DaffPersonalizedCart } from '@daffodil/cart-personalization';
import { DaffAppliedPersonalization } from '@daffodil/product-personalization';

import { DaffCartPersonalizationFacadeInterface } from './facade.interface';
import { getDaffCartPersonalizationSelectors } from '../selectors/public_api';

/**
 * Exposes the personalization of cart items.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffCartPersonalizationFacade implements DaffCartPersonalizationFacadeInterface {
  private selectors = getDaffCartPersonalizationSelectors();

  constructor(
    private store: Store<DaffCartStateRootSlice<DaffPersonalizedCart>>,
  ) {}

  getItemPersonalization(itemId: DaffCartItem['id']): Observable<Array<DaffAppliedPersonalization>> {
    return this.store.select(this.selectors.selectCartItemPersonalization(itemId));
  }

  isItemPersonalized(itemId: DaffCartItem['id']): Observable<boolean> {
    return this.store.select(this.selectors.selectCartItemIsPersonalized(itemId));
  }

  dispatch(action: Action) {
    this.store.dispatch(action);
  }
}
