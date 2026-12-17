import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import {
  MagentoCartItemSelectedOptionPriceType,
  MagentoSelectedCustomizableOption,
  MagentoSelectedCustomizableOptionValue,
} from '@daffodil/cart-personalization/driver/magento/2.4.7';
import { DaffModelFactory } from '@daffodil/core/testing';

export class MockMagentoSelectedCustomizableOptionValue implements MagentoSelectedCustomizableOptionValue {
  customizable_option_value_uid = btoa(`custom-option/${faker.number.int({ min: 1, max: 9999 })}/${faker.number.int({ min: 1, max: 9999 })}`);
  label = faker.commerce.productAdjective();
  value = faker.number.int({ min: 1, max: 9999 }).toString();
  price = {
    type: MagentoCartItemSelectedOptionPriceType.Fixed,
    units: '$',
    value: faker.number.int({ min: 0, max: 20 }),
  };
}

@Injectable({
  providedIn: 'root',
})
export class MagentoSelectedCustomizableOptionValueFactory extends DaffModelFactory<MagentoSelectedCustomizableOptionValue> {
  constructor() {
    super(MockMagentoSelectedCustomizableOptionValue);
  }
}

/**
 * A drop down option with one chosen value.
 */
export class MockMagentoSelectedCustomizableOption implements MagentoSelectedCustomizableOption {
  customizable_option_uid = btoa(`custom-option/${faker.number.int({ min: 1, max: 9999 })}`);
  label = faker.commerce.productAdjective();
  type = 'drop_down';
  is_required = faker.datatype.boolean();
  sort_order = faker.number.int({ min: 0, max: 100 });
  values = [this.valueFactory.create()];

  constructor(
    private valueFactory: MagentoSelectedCustomizableOptionValueFactory,
  ) {}
}

@Injectable({
  providedIn: 'root',
})
export class MagentoSelectedCustomizableOptionFactory extends DaffModelFactory<MagentoSelectedCustomizableOption, typeof MockMagentoSelectedCustomizableOption> {
  constructor(
    valueFactory: MagentoSelectedCustomizableOptionValueFactory,
  ) {
    super(MockMagentoSelectedCustomizableOption, valueFactory);
  }
}
