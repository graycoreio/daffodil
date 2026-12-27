import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import type { MagentoSelectedPaymentMethod } from '@daffodil/platform-types-magento/auto';

export class MockMagentoSelectedPaymentMethod implements MagentoSelectedPaymentMethod {
  __typename = <const>'SelectedPaymentMethod';
  code = faker.lorem.word();
  title = faker.lorem.word();
  purchase_order_number = faker.lorem.word();
}

@Injectable({
  providedIn: 'root',
})
export class MagentoSelectedPaymentMethodFactory extends DaffModelFactory<MagentoSelectedPaymentMethod> {
  constructor() {
    super(MockMagentoSelectedPaymentMethod);
  }
}
