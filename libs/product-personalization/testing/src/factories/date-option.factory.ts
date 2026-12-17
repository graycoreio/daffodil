import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  DaffDatePersonalizationMode,
  DaffDatePersonalizationOption,
  DaffPersonalizationOptionType,
} from '@daffodil/product-personalization';

export class MockDatePersonalizationOption implements DaffDatePersonalizationOption {
  type: DaffPersonalizationOptionType.Date = DaffPersonalizationOptionType.Date;
  id = faker.string.uuid();
  label = faker.commerce.productAdjective();
  required = faker.datatype.boolean();
  sortOrder = faker.number.int({ min: 0, max: 100 });
  mode = DaffDatePersonalizationMode.Date;
}

@Injectable({
  providedIn: 'root',
})
export class DaffDatePersonalizationOptionFactory extends DaffModelFactory<DaffDatePersonalizationOption> {
  constructor() {
    super(MockDatePersonalizationOption);
  }
}
