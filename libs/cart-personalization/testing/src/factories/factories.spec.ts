import { TestBed } from '@angular/core/testing';

import { DaffPersonalizedCartItemInputFactory } from './personalized-cart-item-input.factory';
import { DaffPersonalizedCartItemFactory } from './personalized-cart-item.factory';

describe('@daffodil/cart-personalization/testing | factories', () => {
  it('should create personalized cart items', () => {
    const item = TestBed.inject(DaffPersonalizedCartItemFactory).create();

    expect(item.id).toBeDefined();
    expect(item.personalization.length).toEqual(2);
  });

  it('should create personalized cart item inputs', () => {
    const input = TestBed.inject(DaffPersonalizedCartItemInputFactory).create();

    expect(input.productId).toBeDefined();
    expect(input.personalization.length).toEqual(2);
  });
});
