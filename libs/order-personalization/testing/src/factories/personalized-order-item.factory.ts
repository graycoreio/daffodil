import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import { MockOrderItem } from '@daffodil/order/testing';
import { DaffPersonalizedOrderItem } from '@daffodil/order-personalization';
import { DaffAppliedPersonalizationFactory } from '@daffodil/product-personalization/testing';

export class MockPersonalizedOrderItem extends MockOrderItem implements DaffPersonalizedOrderItem {
  personalization = this.appliedFactory.createMany(faker.number.int({ min: 1, max: 2 }));

  constructor(
    private appliedFactory: DaffAppliedPersonalizationFactory,
  ) {
    super();
  }
}

/**
 * Creates order items that always have personalization.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffPersonalizedOrderItemFactory extends DaffModelFactory<DaffPersonalizedOrderItem, typeof MockPersonalizedOrderItem> {
  constructor(
    appliedFactory: DaffAppliedPersonalizationFactory,
  ) {
    super(MockPersonalizedOrderItem, appliedFactory);
  }
}
