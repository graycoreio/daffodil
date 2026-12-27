import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import type { MagentoAppliedCoupon } from '@daffodil/platform-types-magento/auto';

export class MockMagentoCartCoupon implements MagentoAppliedCoupon {
  __typename = <const>'AppliedCoupon';
  code = faker.string.alphanumeric(20);
};

@Injectable({
  providedIn: 'root',
})
export class MagentoCartCouponFactory extends DaffModelFactory<MagentoAppliedCoupon> {
  constructor() {
    super(MockMagentoCartCoupon);
  }
}
