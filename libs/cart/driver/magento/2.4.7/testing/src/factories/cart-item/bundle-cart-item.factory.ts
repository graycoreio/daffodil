import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { Constructable } from '@daffodil/core';
import {
  DaffModelFactory,
  enforceUnique,
} from '@daffodil/core/testing';
import type { MagentoBundleCartItem } from '@daffodil/platform-types-magento/auto';

import { MockMagentoCartItemFields } from './cart-item.factory';

export class MockMagentoBundleCartItem extends MockMagentoCartItemFields implements Partial<MagentoBundleCartItem> {
  __typename = <const>'BundleCartItem';
  bundle_options = <MagentoBundleCartItem['bundle_options']>[
    {
      __typename: 'SelectedBundleOption',
      id: enforceUnique(faker.number.int),
      type: 'radio',
      label: faker.lorem.word(),
      values: [{
        __typename: 'SelectedBundleOptionValue',
        id: enforceUnique(faker.number.int),
        label: faker.lorem.word(),
        price: faker.number.int({ min: 1, max: 99 }),
        quantity: 1,
      }],
    },
  ];
}

@Injectable({
  providedIn: 'root',
})
export class MagentoBundleCartItemFactory extends DaffModelFactory<MagentoBundleCartItem> {

  constructor(){
    super(<Constructable<MagentoBundleCartItem>>MockMagentoBundleCartItem);
  }
}
