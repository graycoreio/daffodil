import { TestBed } from '@angular/core/testing';

import { DaffCartDriver } from '@daffodil/cart/driver';
import { provideDaffCartMagentoDriver } from '@daffodil/cart/driver/magento/2.4.7';

import { DaffMagentoCartCustomerService } from './cart.service';
import {
  provideDaffCartCustomerMagentoDriver,
  withMagentoCartCustomer,
} from './provider';

[
  { name: 'withMagentoCartCustomer', providers: () => [provideDaffCartMagentoDriver(withMagentoCartCustomer())]},
  { name: 'provideDaffCartCustomerMagentoDriver (deprecated)', providers: () => [provideDaffCartMagentoDriver(), provideDaffCartCustomerMagentoDriver()]},
].forEach(({ name, providers }) => {
  describe(`@daffodil/cart-customer/driver/magento | ${name}`, () => {
    const customerCartService = jasmine.createSpyObj('DaffMagentoCartCustomerService', ['get']);

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          ...providers(),
          { provide: DaffMagentoCartCustomerService, useValue: customerCartService },
        ],
      });
    });

    it('should override the cart driver with the customer cart service', () => {
      expect(TestBed.inject(DaffCartDriver)).toBe(customerCartService);
    });
  });
});
