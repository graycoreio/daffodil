import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffOrderFactory } from '@daffodil/order/testing';
import { DaffPersonalizedOrder } from '@daffodil/order-personalization';

import { DaffPersonalizedOrderItemFactory } from './personalized-order-item.factory';

/**
 * Creates orders whose items have personalization.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffPersonalizedOrderFactory extends DaffModelFactory<DaffPersonalizedOrder> {
  constructor(
    private orderFactory: DaffOrderFactory,
    private itemFactory: DaffPersonalizedOrderItemFactory,
  ) {
    super(null);
  }

  create(partial: Partial<DaffPersonalizedOrder> = {}): DaffPersonalizedOrder {
    const order = this.orderFactory.create();

    return {
      ...order,
      items: this.itemFactory.createMany(faker.number.int({ min: 1, max: 4 }), { order_id: order.id }),
      ...partial,
    };
  }
}
