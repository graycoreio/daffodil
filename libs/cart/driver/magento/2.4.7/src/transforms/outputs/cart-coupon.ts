import { DaffCartCoupon } from '@daffodil/cart';
import type { MagentoAppliedCoupon } from '@daffodil/platform-types-magento/auto';

export function daffMagentoCouponTransform(coupon: MagentoAppliedCoupon): DaffCartCoupon {
  return {
    id: coupon.code,
    code: coupon.code,
  };
}
