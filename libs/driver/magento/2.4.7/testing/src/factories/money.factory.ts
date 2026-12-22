import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import { MagentoMoney } from '@daffodil/driver/magento/2.4.7/types';

export class MockMagentoMoney implements MagentoMoney {
  __typename = 'Money';
  value = faker.number.int({ min: 1, max: 10000 });
  currency = faker.finance.currencyCode();
};

@Injectable({
  providedIn: 'root',
})
export class MagentoMoneyFactory extends DaffModelFactory<MagentoMoney> {
  constructor() {
    super(MockMagentoMoney);
  }
}
