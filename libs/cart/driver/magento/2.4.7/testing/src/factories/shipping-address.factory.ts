import { Injectable } from '@angular/core';

import { MagentoCartAddress } from '@daffodil/cart/driver/magento/2.4.7';
import { Constructable } from '@daffodil/core';
import { DaffModelFactory } from '@daffodil/core/testing';
import type { MagentoShippingCartAddress } from '@daffodil/platform-types-magento/auto';

import { MockMagentoCartAddressFields } from './cart-address.factory';

export class MockMagentoShippingAddress extends MockMagentoCartAddressFields implements Partial<MagentoCartAddress<MagentoShippingCartAddress>> {
  __typename = <const>'ShippingCartAddress';
  available_shipping_methods: MagentoShippingCartAddress['available_shipping_methods'] = [];
  selected_shipping_method: MagentoShippingCartAddress['selected_shipping_method'] = null;
}

@Injectable({
  providedIn: 'root',
})
export class MagentoShippingAddressFactory extends DaffModelFactory<MagentoCartAddress<MagentoShippingCartAddress>> {
  constructor() {
    super(<Constructable<MagentoCartAddress<MagentoShippingCartAddress>>>MockMagentoShippingAddress);
  }
}
