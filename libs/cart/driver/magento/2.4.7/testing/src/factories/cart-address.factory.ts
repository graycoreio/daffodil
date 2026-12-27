import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { MagentoCartAddress } from '@daffodil/cart/driver/magento/2.4.7';
import { Constructable } from '@daffodil/core';
import {
  DaffModelFactory,
  enforceUnique,
} from '@daffodil/core/testing';
import type {
  MagentoBillingCartAddress,
  MagentoCartAddressInterface,
} from '@daffodil/platform-types-magento/auto';

/**
 * The fields that the billing and shipping addresses of a cart share.
 * It only has the fields that the driver's queries select.
 */
export class MockMagentoCartAddressFields implements Partial<MagentoCartAddress> {
  customer_address_id = enforceUnique(faker.number.int);
  region: MagentoCartAddressInterface['region'] = {
    __typename: 'CartAddressRegion',
    region_id: enforceUnique(faker.number.int),
    code: faker.location.state({ abbreviated: true }),
  };
  country: MagentoCartAddressInterface['country'] = {
    __typename: 'CartAddressCountry',
    code: faker.location.countryCode(),
    label: faker.location.country(),
  };
  street = [faker.location.streetAddress()];
  company = faker.company.name();
  telephone = faker.phone.number();
  postcode = faker.location.zipCode();
  city = faker.location.city();
  firstname = faker.person.firstName();
  lastname = faker.person.lastName();
  email = faker.internet.email();
}

export class MockMagentoCartAddress extends MockMagentoCartAddressFields implements Partial<MagentoCartAddress<MagentoBillingCartAddress>> {
  __typename = <const>'BillingCartAddress';
}

@Injectable({
  providedIn: 'root',
})
export class MagentoCartAddressFactory extends DaffModelFactory<MagentoCartAddress<MagentoBillingCartAddress>> {
  constructor() {
    super(<Constructable<MagentoCartAddress<MagentoBillingCartAddress>>>MockMagentoCartAddress);
  }
}
