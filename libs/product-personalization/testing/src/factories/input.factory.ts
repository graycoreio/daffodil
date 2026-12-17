import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  DaffPersonalizationOptionType,
  DaffTextPersonalizationInput,
} from '@daffodil/product-personalization';

export class MockTextPersonalizationInput implements DaffTextPersonalizationInput {
  type: DaffPersonalizationOptionType.Text = DaffPersonalizationOptionType.Text;
  optionId = faker.string.uuid();
  value = faker.lorem.words(2);
}

/**
 * Creates text personalization inputs.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffTextPersonalizationInputFactory extends DaffModelFactory<DaffTextPersonalizationInput> {
  constructor() {
    super(MockTextPersonalizationInput);
  }
}
