import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { Constructable } from '@daffodil/core';
import { DaffModelFactory } from '@daffodil/core/testing';
import type { MagentoAvailableShippingMethod } from '@daffodil/platform-types-magento/auto';

import { mockMagentoMoney } from './money';

export class MockMagentoAvailableShippingMethod implements Partial<MagentoAvailableShippingMethod> {
  __typename = <const>'AvailableShippingMethod';
  carrier_code = faker.lorem.word();
  carrier_title = faker.lorem.words(2);
  method_title = faker.lorem.words(2);
  method_code = faker.lorem.word();
  amount = mockMagentoMoney();
}

@Injectable({
  providedIn: 'root',
})
export class MagentoAvailableShippingMethodFactory extends DaffModelFactory<MagentoAvailableShippingMethod> {
  constructor() {
    super(<Constructable<MagentoAvailableShippingMethod>>MockMagentoAvailableShippingMethod);
  }
}
