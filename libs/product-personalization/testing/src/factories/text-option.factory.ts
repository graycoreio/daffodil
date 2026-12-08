import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  DaffPersonalizationOptionType,
  DaffPersonalizationPriceType,
  DaffTextPersonalizationOption,
} from '@daffodil/product-personalization';

export class MockTextPersonalizationOption implements DaffTextPersonalizationOption {
  type: DaffPersonalizationOptionType.Text = DaffPersonalizationOptionType.Text;
  id = faker.string.uuid();
  label = faker.commerce.productAdjective();
  required = faker.datatype.boolean();
  sortOrder = faker.number.int({ min: 0, max: 100 });
  multiline = faker.datatype.boolean();
  maxLength = faker.number.int({ min: 10, max: 100 });
  price = {
    amount: faker.number.int({ min: 0, max: 20 }),
    type: DaffPersonalizationPriceType.Fixed,
  };
}

@Injectable({
  providedIn: 'root',
})
export class DaffTextPersonalizationOptionFactory extends DaffModelFactory<DaffTextPersonalizationOption> {
  constructor() {
    super(MockTextPersonalizationOption);
  }
}
