import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  DaffPersonalizationOptionValue,
  DaffPersonalizationPriceType,
} from '@daffodil/product-personalization';

export class MockPersonalizationOptionValue implements DaffPersonalizationOptionValue {
  id = faker.string.uuid();
  label = faker.commerce.productAdjective();
  sortOrder = faker.number.int({ min: 0, max: 100 });
  price = {
    amount: faker.number.int({ min: 0, max: 20 }),
    type: DaffPersonalizationPriceType.Fixed,
  };
}

@Injectable({
  providedIn: 'root',
})
export class DaffPersonalizationOptionValueFactory extends DaffModelFactory<DaffPersonalizationOptionValue> {
  constructor() {
    super(MockPersonalizationOptionValue);
  }
}
