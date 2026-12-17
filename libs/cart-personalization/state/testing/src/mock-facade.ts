import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { DaffCartItem } from '@daffodil/cart';
import { DaffCartPersonalizationFacadeInterface } from '@daffodil/cart-personalization/state';
import { DaffAppliedPersonalization } from '@daffodil/product-personalization';

@Injectable({ providedIn: 'root' })
export class MockDaffCartPersonalizationFacade implements DaffCartPersonalizationFacadeInterface {
  itemPersonalization$ = new BehaviorSubject<Array<DaffAppliedPersonalization>>([]);
  isItemPersonalized$ = new BehaviorSubject<boolean>(false);

  getItemPersonalization(itemId: DaffCartItem['id']) {
    return this.itemPersonalization$;
  }
  isItemPersonalized(itemId: DaffCartItem['id']) {
    return this.isItemPersonalized$;
  }
  dispatch(action) {}
}
