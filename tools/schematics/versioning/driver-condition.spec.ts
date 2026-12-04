import { daffVersioningIsDriverCondition } from './driver-condition';

describe('@daffodil/commerce/versioning | daffVersioningIsDriverCondition', () => {
  it('matches driver conditions', () => {
    expect(daffVersioningIsDriverCondition('cart-magento-2.4.7')).toBeTrue();
    expect(daffVersioningIsDriverCondition('customer-order-magento-2.4.6')).toBeTrue();
  });

  it('does not match other conditions', () => {
    expect(daffVersioningIsDriverCondition('development')).toBeFalse();
    expect(daffVersioningIsDriverCondition('my-condition')).toBeFalse();
  });
});
