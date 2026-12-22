import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  MagentoDiscount,
  MagentoMoney,
} from '@daffodil/driver/magento/2.4.7/types';

import { MagentoMoneyFactory } from './money.factory';

export class MockMagentoDiscount implements MagentoDiscount {
  __typename = 'Discount';
  amount = this.money();
  label = faker.lorem.word();

  private money(): MagentoMoney {
    return (new MagentoMoneyFactory()).create();
  }
};

@Injectable({
  providedIn: 'root',
})
export class MagentoDiscountFactory extends DaffModelFactory<MagentoDiscount> {
  constructor() {
    super(MockMagentoDiscount);
  }
}
