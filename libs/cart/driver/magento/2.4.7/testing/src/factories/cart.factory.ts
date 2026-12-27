import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { Constructable } from '@daffodil/core';
import { DaffModelFactory } from '@daffodil/core/testing';
import type { MagentoCart } from '@daffodil/platform-types-magento/auto';

import { mockMagentoMoney } from './money';

/**
 * A mock of a Magento cart. It only has the fields that the driver's queries select.
 */
export class MockMagentoCart implements Partial<MagentoCart> {
  __typename = <const>'Cart';
  id = faker.string.uuid();
  prices = <MagentoCart['prices']>{
    __typename: 'CartPrices',
    subtotal_excluding_tax: mockMagentoMoney(),
    grand_total: mockMagentoMoney(),
    subtotal_including_tax: mockMagentoMoney(),
    subtotal_with_discount_excluding_tax: mockMagentoMoney(),
    applied_taxes: [{
      __typename: 'CartTaxItem',
      amount: mockMagentoMoney(),
      label: 'tax',
    }],
    discounts: [{
      __typename: 'Discount',
      amount: mockMagentoMoney(),
      label: 'discount',
    }],
  };
  applied_coupons: MagentoCart['applied_coupons'] = [];
  items: MagentoCart['items'] = [];
  billing_address: MagentoCart['billing_address'] = null;
  shipping_addresses: MagentoCart['shipping_addresses'] = [];
  available_payment_methods: MagentoCart['available_payment_methods'] = [];
  selected_payment_method: MagentoCart['selected_payment_method'] = null;
  email = faker.internet.email();
};

@Injectable({
  providedIn: 'root',
})
export class MagentoCartFactory extends DaffModelFactory<MagentoCart> {
  constructor() {
    super(<Constructable<MagentoCart>>MockMagentoCart);
  }
}
