import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  DaffPersonalizationOptionType,
  DaffSelectPersonalizationDisplay,
  DaffSelectPersonalizationOption,
} from '@daffodil/product-personalization';

import { DaffPersonalizationOptionValueFactory } from './option-value.factory';

export class MockSelectPersonalizationOption implements DaffSelectPersonalizationOption {
  type: DaffPersonalizationOptionType.Select = DaffPersonalizationOptionType.Select;
  id = faker.string.uuid();
  label = faker.commerce.productAdjective();
  required = faker.datatype.boolean();
  sortOrder = faker.number.int({ min: 0, max: 100 });
  display = faker.helpers.enumValue(DaffSelectPersonalizationDisplay);
  values = this.valueFactory.createMany(faker.number.int({ min: 2, max: 5 }));

  constructor(
    private valueFactory: DaffPersonalizationOptionValueFactory,
  ) {}
}

@Injectable({
  providedIn: 'root',
})
export class DaffSelectPersonalizationOptionFactory extends DaffModelFactory<DaffSelectPersonalizationOption, typeof MockSelectPersonalizationOption> {
  constructor(
    valueFactory: DaffPersonalizationOptionValueFactory,
  ) {
    super(MockSelectPersonalizationOption, valueFactory);
  }
}
