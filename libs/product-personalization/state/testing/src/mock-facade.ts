import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { DaffProduct } from '@daffodil/product';
import {
  DaffPersonalizationInputBase,
  DaffPersonalizationOptionBase,
  DaffPersonalizationValidationError,
  DaffPersonalizationValues,
} from '@daffodil/product-personalization';
import { DaffProductPersonalizationFacadeInterface } from '@daffodil/product-personalization/state';

@Injectable({ providedIn: 'root' })
export class MockDaffProductPersonalizationFacade implements DaffProductPersonalizationFacadeInterface {
  options$ = new BehaviorSubject<Array<DaffPersonalizationOptionBase>>([]);
  values$ = new BehaviorSubject<DaffPersonalizationValues>({});
  input$ = new BehaviorSubject<Array<DaffPersonalizationInputBase>>([]);
  errors$ = new BehaviorSubject<Array<DaffPersonalizationValidationError>>([]);
  isValid$ = new BehaviorSubject<boolean>(true);
  priceAdjustment$ = new BehaviorSubject<number>(0);
  price$ = new BehaviorSubject<number>(null);

  getOptions(id: DaffProduct['id']) {
    return this.options$;
  }
  getValues(id: DaffProduct['id']) {
    return this.values$;
  }
  getInput(id: DaffProduct['id']) {
    return this.input$;
  }
  getErrors(id: DaffProduct['id']) {
    return this.errors$;
  }
  isValid(id: DaffProduct['id']) {
    return this.isValid$;
  }
  getPriceAdjustment(id: DaffProduct['id']) {
    return this.priceAdjustment$;
  }
  getPrice(id: DaffProduct['id']) {
    return this.price$;
  }
  dispatch(action) {}
}
