import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  DaffPersonalizationOptionType,
  DaffPersonalizationSwatchType,
  DaffSwatchPersonalizationOption,
  DaffSwatchPersonalizationOptionValue,
} from '@daffodil/product-personalization';

import { MockPersonalizationOptionValue } from './option-value.factory';

export class MockSwatchPersonalizationOptionValue extends MockPersonalizationOptionValue implements DaffSwatchPersonalizationOptionValue {
  swatch = {
    type: <const>DaffPersonalizationSwatchType.Color,
    color: faker.color.rgb(),
  };
}

@Injectable({
  providedIn: 'root',
})
export class DaffSwatchPersonalizationOptionValueFactory extends DaffModelFactory<DaffSwatchPersonalizationOptionValue> {
  constructor() {
    super(MockSwatchPersonalizationOptionValue);
  }
}

export class MockSwatchPersonalizationOption implements DaffSwatchPersonalizationOption {
  type: DaffPersonalizationOptionType.Swatch = DaffPersonalizationOptionType.Swatch;
  id = faker.string.uuid();
  label = faker.commerce.productAdjective();
  required = faker.datatype.boolean();
  sortOrder = faker.number.int({ min: 0, max: 100 });
  values = this.valueFactory.createMany(faker.number.int({ min: 2, max: 6 }));

  constructor(
    private valueFactory: DaffSwatchPersonalizationOptionValueFactory,
  ) {}
}

@Injectable({
  providedIn: 'root',
})
export class DaffSwatchPersonalizationOptionFactory extends DaffModelFactory<DaffSwatchPersonalizationOption, typeof MockSwatchPersonalizationOption> {
  constructor(
    valueFactory: DaffSwatchPersonalizationOptionValueFactory,
  ) {
    super(MockSwatchPersonalizationOption, valueFactory);
  }
}
