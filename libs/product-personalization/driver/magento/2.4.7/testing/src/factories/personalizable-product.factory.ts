import { Injectable } from '@angular/core';

import { DaffModelFactory } from '@daffodil/core/testing';
import { MockMagentoCoreProduct } from '@daffodil/product/driver/magento/2.4.7/testing';
import {
  MagentoCustomizableOptionBase,
  MagentoPersonalizableProduct,
} from '@daffodil/product-personalization/driver/magento/2.4.7';

import {
  MagentoCustomizableDropDownOptionFactory,
  MagentoCustomizableFieldOptionFactory,
} from './customizable-options.factory';

export class MockMagentoPersonalizableProduct extends MockMagentoCoreProduct implements MagentoPersonalizableProduct {
  options: Array<MagentoCustomizableOptionBase> = [
    this.fieldOptionFactory.create({ sort_order: 1 }),
    this.dropDownOptionFactory.create({ sort_order: 2 }),
  ];

  constructor(
    private fieldOptionFactory: MagentoCustomizableFieldOptionFactory,
    private dropDownOptionFactory: MagentoCustomizableDropDownOptionFactory,
  ) {
    super();
  }
}

/**
 * Creates Magento products with a text field option and a drop down option.
 */
@Injectable({
  providedIn: 'root',
})
export class MagentoPersonalizableProductFactory extends DaffModelFactory<MagentoPersonalizableProduct, typeof MockMagentoPersonalizableProduct> {
  constructor(
    fieldOptionFactory: MagentoCustomizableFieldOptionFactory,
    dropDownOptionFactory: MagentoCustomizableDropDownOptionFactory,
  ) {
    super(MockMagentoPersonalizableProduct, fieldOptionFactory, dropDownOptionFactory);
  }
}
