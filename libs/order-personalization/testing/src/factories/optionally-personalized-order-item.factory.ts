import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffPersonalizedOrderItem } from '@daffodil/order-personalization';

import { DaffPersonalizedOrderItemFactory } from './personalized-order-item.factory';

/**
 * Creates order items where about a third have personalization and the rest have an empty list.
 * The in-memory and testing order drivers use it in place of `DaffOrderItemFactory`.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffOptionallyPersonalizedOrderItemFactory extends DaffModelFactory<DaffPersonalizedOrderItem> {
  constructor(
    private personalizedFactory: DaffPersonalizedOrderItemFactory,
  ) {
    super(null);
  }

  create(partial: Partial<DaffPersonalizedOrderItem> = {}): DaffPersonalizedOrderItem {
    const item = this.personalizedFactory.create(partial);

    return partial.personalization || faker.number.int({ min: 0, max: 2 }) === 0
      ? item
      : { ...item, personalization: []};
  }
}
