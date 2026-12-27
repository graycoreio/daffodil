import { TestBed } from '@angular/core/testing';


import type { MagentoShippingCartAddress } from '@daffodil/platform-types-magento/auto';

import { MagentoShippingAddressFactory } from './shipping-address.factory';

describe('@daffodil/cart/driver/magento/testing | MagentoShippingAddressFactory', () => {
  let factory: MagentoShippingAddressFactory;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MagentoShippingAddressFactory],
    });

    factory = TestBed.inject(MagentoShippingAddressFactory);
  });

  it('should be created', () => {
    expect(factory).toBeTruthy();
  });

  describe('create', () => {
    let result: MagentoShippingCartAddress;

    beforeEach(() => {
      result = factory.create();
    });

    it('should return a ShippingAddress with all required fields defined', () => {
      expect(result.available_shipping_methods).toBeDefined();
      expect(result.selected_shipping_method).toBeDefined();
    });
  });
});
