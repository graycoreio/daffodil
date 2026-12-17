import { Injectable } from '@angular/core';

import { DaffMockCartItem } from '@daffodil/cart/testing';
import { DaffPersonalizedCartItem } from '@daffodil/cart-personalization';
import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffAppliedPersonalizationFactory } from '@daffodil/product-personalization/testing';

export class MockPersonalizedCartItem extends DaffMockCartItem implements DaffPersonalizedCartItem {
  personalization = this.appliedFactory.createMany(2);

  constructor(
    private appliedFactory: DaffAppliedPersonalizationFactory,
  ) {
    super();
  }
}

@Injectable({
  providedIn: 'root',
})
export class DaffPersonalizedCartItemFactory extends DaffModelFactory<DaffPersonalizedCartItem, typeof MockPersonalizedCartItem> {
  constructor(
    appliedFactory: DaffAppliedPersonalizationFactory,
  ) {
    super(MockPersonalizedCartItem, appliedFactory);
  }
}
