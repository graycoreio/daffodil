import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  ShopifyMoneyV2,
  ShopifyCurrencyCode,
} from '@daffodil/platform-types-shopify';

class MockShopifyMoney implements ShopifyMoneyV2 {
  __typename = <const>'MoneyV2';
  amount = parseFloat(faker.commerce.price());
  currencyCode = faker.helpers.arrayElement<ShopifyCurrencyCode>(['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY']);
}

@Injectable({
  providedIn: 'root',
})
export class ShopifyMoneyFactory extends DaffModelFactory<ShopifyMoneyV2, typeof MockShopifyMoney> {
  constructor(){
    super(MockShopifyMoney);
  }
}
