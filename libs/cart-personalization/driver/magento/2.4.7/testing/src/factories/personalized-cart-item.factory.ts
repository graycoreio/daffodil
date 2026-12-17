import { Injectable } from '@angular/core';

import { MockMagentoCartItem } from '@daffodil/cart/driver/magento/2.4.7/testing';
import { MagentoPersonalizedCartItem } from '@daffodil/cart-personalization/driver/magento/2.4.7';
import { DaffModelFactory } from '@daffodil/core/testing';

import { MagentoSelectedCustomizableOptionFactory } from './selected-customizable-option.factory';

export class MockMagentoPersonalizedCartItem extends MockMagentoCartItem implements MagentoPersonalizedCartItem {
  customizable_options = this.optionFactory.createMany(2);

  constructor(
    private optionFactory: MagentoSelectedCustomizableOptionFactory,
  ) {
    super();
  }
}

@Injectable({
  providedIn: 'root',
})
export class MagentoPersonalizedCartItemFactory extends DaffModelFactory<MagentoPersonalizedCartItem, typeof MockMagentoPersonalizedCartItem> {
  constructor(
    optionFactory: MagentoSelectedCustomizableOptionFactory,
  ) {
    super(MockMagentoPersonalizedCartItem, optionFactory);
  }
}
