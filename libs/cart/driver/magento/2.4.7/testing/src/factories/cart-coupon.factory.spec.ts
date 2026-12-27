import { TestBed } from '@angular/core/testing';


import type { MagentoAppliedCoupon } from '@daffodil/platform-types-magento/auto';

import { MagentoCartCouponFactory } from './cart-coupon.factory';

describe('Cart | Testing | Factories | CartCouponFactory', () => {
  let factory: MagentoCartCouponFactory;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MagentoCartCouponFactory],
    });

    factory = TestBed.inject(MagentoCartCouponFactory);
  });

  it('should be created', () => {
    expect(factory).toBeTruthy();
  });

  describe('create', () => {
    let result: MagentoAppliedCoupon;

    beforeEach(() => {
      result = factory.create();
    });

    it('should return a CartCoupon with all required fields defined', () => {
      expect(result.code).toBeDefined();
    });
  });
});
