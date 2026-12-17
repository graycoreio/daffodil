import { Injectable } from '@angular/core';
import {
  Action,
  Store,
} from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { DaffOrderStateRootSlice } from '@daffodil/order/state';
import { DaffPersonalizedOrder } from '@daffodil/order-personalization';
import { DaffAppliedPersonalization } from '@daffodil/product-personalization';

import { DaffOrderPersonalizationFacadeInterface } from './facade.interface';
import { getDaffOrderPersonalizationSelectors } from '../selectors/public_api';

/**
 * Exposes the personalization of ordered items. The personalization is loaded with the order, so no extra state is needed.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffOrderPersonalizationFacade implements DaffOrderPersonalizationFacadeInterface {
  private selectors = getDaffOrderPersonalizationSelectors();

  constructor(
    private store: Store<DaffOrderStateRootSlice<DaffPersonalizedOrder>>,
  ) {}

  getItemsPersonalization(orderId: DaffPersonalizedOrder['id']): Observable<Array<Array<DaffAppliedPersonalization>>> {
    return this.store.select(this.selectors.selectOrderItemsPersonalization(orderId));
  }

  getItemPersonalization(orderId: DaffPersonalizedOrder['id'], itemIndex: number): Observable<Array<DaffAppliedPersonalization>> {
    return this.getItemsPersonalization(orderId).pipe(
      map((items) => items[itemIndex] ?? []),
    );
  }

  hasPersonalization(orderId: DaffPersonalizedOrder['id']): Observable<boolean> {
    return this.store.select(this.selectors.selectOrderHasPersonalization(orderId));
  }

  dispatch(action: Action) {
    this.store.dispatch(action);
  }
}
