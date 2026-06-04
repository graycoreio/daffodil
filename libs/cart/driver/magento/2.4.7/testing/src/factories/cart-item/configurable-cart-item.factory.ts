import { Injectable } from '@angular/core';

import {
  MagentoCartItemTypeEnum,
  MagentoConfigurableCartItem,
} from '@daffodil/cart/driver/magento/2.4.7';
import { DaffModelFactory } from '@daffodil/core/testing';

import { MockMagentoCartItem } from './cart-item.factory';

export class MockMagentoConfigurableCartItem extends MockMagentoCartItem implements MagentoConfigurableCartItem {
  __typename = MagentoCartItemTypeEnum.Configurable;
  configurable_options = [
    {
      configurable_product_option_uid: 'MQ==',
      configurable_product_option_value_uid: 'Mg==',
      option_label: 'Color',
      value_label: 'Red',
    },
    {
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
    super(MockMagentoConfigurableCartItem);
  }
}
