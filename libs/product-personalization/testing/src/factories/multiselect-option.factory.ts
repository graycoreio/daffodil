import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  DaffMultiselectPersonalizationDisplay,
  DaffMultiselectPersonalizationOption,
  DaffPersonalizationOptionType,
} from '@daffodil/product-personalization';

import { DaffPersonalizationOptionValueFactory } from './option-value.factory';

export class MockMultiselectPersonalizationOption implements DaffMultiselectPersonalizationOption {
  type: DaffPersonalizationOptionType.Multiselect = DaffPersonalizationOptionType.Multiselect;
  id = faker.string.uuid();
  label = faker.commerce.productAdjective();
  required = faker.datatype.boolean();
  sortOrder = faker.number.int({ min: 0, max: 100 });
  display = faker.helpers.enumValue(DaffMultiselectPersonalizationDisplay);
  values = this.valueFactory.createMany(faker.number.int({ min: 1, max: 5 }));

  constructor(
    private valueFactory: DaffPersonalizationOptionValueFactory,
  ) {}
}

@Injectable({
  providedIn: 'root',
})
export class DaffMultiselectPersonalizationOptionFactory extends DaffModelFactory<DaffMultiselectPersonalizationOption, typeof MockMultiselectPersonalizationOption> {
  constructor(
    valueFactory: DaffPersonalizationOptionValueFactory,
  ) {
    super(MockMultiselectPersonalizationOption, valueFactory);
  }
}
