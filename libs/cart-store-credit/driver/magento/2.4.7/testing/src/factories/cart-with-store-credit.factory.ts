import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { MockMagentoCart } from '@daffodil/cart/driver/magento/2.4.7/testing';
import { MagentoCartWithStoreCredit } from '@daffodil/cart-store-credit/driver/magento/2.4.7';
import { Constructable } from '@daffodil/core';
import { DaffModelFactory } from '@daffodil/core/testing';
import { MagentoMoneyFactory } from '@daffodil/driver/magento/testing';
import type { MagentoMoney } from '@daffodil/platform-types-magento/auto';

export class MockMagentoCartWithStoreCredit extends MockMagentoCart implements Partial<MagentoCartWithStoreCredit> {
  applied_store_credit: MagentoCartWithStoreCredit['applied_store_credit'];

  constructor(
    moneyFactory: MagentoMoneyFactory,
  ) {
    super();
    this.applied_store_credit = {
      // the factory is typed with the money type of `@daffodil/driver/magento`, not the one of Magento's schema
      applied_balance: <MagentoMoney>moneyFactory.create(),
      enabled: faker.datatype.boolean(),
    };
  }
}

@Injectable({
  providedIn: 'root',
})
export class MagentoCartWithStoreCreditFactory extends DaffModelFactory<MagentoCartWithStoreCredit> {
  constructor(
    moneyFactory: MagentoMoneyFactory,
  ) {
    super(<Constructable<MagentoCartWithStoreCredit>>MockMagentoCartWithStoreCredit, moneyFactory);
  }
}
