import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { Constructable } from '@daffodil/core';
import { DaffModelFactory } from '@daffodil/core/testing';
import type { MagentoSelectedShippingMethod } from '@daffodil/platform-types-magento/auto';

import { mockMagentoMoney } from './money';

export class MockMagentoSelectedShippingMethod implements Partial<MagentoSelectedShippingMethod> {
  __typename = <const>'SelectedShippingMethod';
  carrier_code = faker.lorem.word();
  carrier_title = faker.lorem.words(2);
  method_title = faker.lorem.words(2);
  method_code = faker.lorem.word();
  amount = mockMagentoMoney();
}

@Injectable({
  providedIn: 'root',
})
export class MagentoSelectedShippingMethodFactory extends DaffModelFactory<MagentoSelectedShippingMethod> {
  constructor() {
    super(<Constructable<MagentoSelectedShippingMethod>>MockMagentoSelectedShippingMethod);
  }
}
