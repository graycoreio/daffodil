import { TestBed } from '@angular/core/testing';

import { DaffOptionallyPersonalizedOrderItemFactory } from './optionally-personalized-order-item.factory';
import { DaffPersonalizedOrderItemFactory } from './personalized-order-item.factory';
import { DaffPersonalizedOrderFactory } from './personalized-order.factory';

describe('@daffodil/order-personalization/testing | factories', () => {
  it('should create personalized order items', () => {
    expect(TestBed.inject(DaffPersonalizedOrderItemFactory).create().personalization.length).toBeGreaterThan(0);
  });

  it('should create orders with personalized items', () => {
    const order = TestBed.inject(DaffPersonalizedOrderFactory).create();

    expect(order.id).toBeDefined();
    order.items.forEach((item) => {
      expect(item.order_id).toEqual(order.id);
      expect(item.personalization.length).toBeGreaterThan(0);
    });
  });

  it('should create order items that always have a personalization list', () => {
    TestBed.inject(DaffOptionallyPersonalizedOrderItemFactory).createMany(10).forEach((item) => {
      expect(Array.isArray(item.personalization)).toBeTrue();
    });
  });
});
