import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { DaffPersonalizedOrder } from '@daffodil/order-personalization';
import { DaffOrderPersonalizationFacadeInterface } from '@daffodil/order-personalization/state';
import { DaffAppliedPersonalization } from '@daffodil/product-personalization';

@Injectable({ providedIn: 'root' })
export class MockDaffOrderPersonalizationFacade implements DaffOrderPersonalizationFacadeInterface {
  itemsPersonalization$ = new BehaviorSubject<Array<Array<DaffAppliedPersonalization>>>([]);
  itemPersonalization$ = new BehaviorSubject<Array<DaffAppliedPersonalization>>([]);
  hasPersonalization$ = new BehaviorSubject<boolean>(false);

  getItemsPersonalization(orderId: DaffPersonalizedOrder['id']) {
    return this.itemsPersonalization$;
  }
  getItemPersonalization(orderId: DaffPersonalizedOrder['id'], itemIndex: number) {
    return this.itemPersonalization$;
  }
  hasPersonalization(orderId: DaffPersonalizedOrder['id']) {
    return this.hasPersonalization$;
  }
  dispatch(action) {}
}
