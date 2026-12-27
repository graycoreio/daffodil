import { Injectable } from '@angular/core';

import { Constructable } from '@daffodil/core';
import { DaffModelFactory } from '@daffodil/core/testing';
import type { MagentoConfigurableCartItem } from '@daffodil/platform-types-magento/auto';

import { MockMagentoCartItemFields } from './cart-item.factory';

export class MockMagentoConfigurableCartItem extends MockMagentoCartItemFields implements Partial<MagentoConfigurableCartItem> {
  __typename = <const>'ConfigurableCartItem';
  configurable_options = <MagentoConfigurableCartItem['configurable_options']>[
    {
      __typename: 'SelectedConfigurableOption',
      configurable_product_option_uid: 'MQ==',
      configurable_product_option_value_uid: 'Mg==',
      option_label: 'Color',
      value_label: 'Red',
    },
    {
      __typename: 'SelectedConfigurableOption',
      configurable_product_option_uid: 'Mw==',
      configurable_product_option_value_uid: 'NA==',
      option_label: 'Size',
      value_label: 'M',
    },
  ];
}

@Injectable({
  providedIn: 'root',
})
export class MagentoConfigurableCartItemFactory extends DaffModelFactory<MagentoConfigurableCartItem> {

  constructor(){
    super(<Constructable<MagentoConfigurableCartItem>>MockMagentoConfigurableCartItem);
  }
}
