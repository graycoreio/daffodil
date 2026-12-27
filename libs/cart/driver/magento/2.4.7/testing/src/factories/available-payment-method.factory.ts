import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { Constructable } from '@daffodil/core';
import { DaffModelFactory } from '@daffodil/core/testing';
import type { MagentoAvailablePaymentMethod } from '@daffodil/platform-types-magento/auto';

export class MockMagentoAvailablePaymentMethod implements Partial<MagentoAvailablePaymentMethod> {
  __typename = <const>'AvailablePaymentMethod';
  code = faker.lorem.word();
  title = faker.lorem.word();
}

@Injectable({
  providedIn: 'root',
})
export class MagentoAvailablePaymentMethodFactory extends DaffModelFactory<MagentoAvailablePaymentMethod> {
  constructor() {
    super(<Constructable<MagentoAvailablePaymentMethod>>MockMagentoAvailablePaymentMethod);
  }
}
