import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  DaffAppliedPersonalization,
  DaffAppliedPersonalizationValue,
} from '@daffodil/product-personalization';

export class MockAppliedPersonalizationValue implements DaffAppliedPersonalizationValue {
  id = faker.string.uuid();
  label = faker.commerce.productAdjective();
  price = faker.number.int({ min: 0, max: 20 });
}

@Injectable({
  providedIn: 'root',
})
export class DaffAppliedPersonalizationValueFactory extends DaffModelFactory<DaffAppliedPersonalizationValue> {
  constructor() {
    super(MockAppliedPersonalizationValue);
  }
}

export class MockAppliedPersonalization implements DaffAppliedPersonalization {
  optionId = faker.string.uuid();
  label = faker.commerce.productAdjective();
  values = this.valueFactory.createMany(faker.number.int({ min: 1, max: 3 }));

  constructor(
    private valueFactory: DaffAppliedPersonalizationValueFactory,
  ) {}
}

@Injectable({
  providedIn: 'root',
})
export class DaffAppliedPersonalizationFactory extends DaffModelFactory<DaffAppliedPersonalization, typeof MockAppliedPersonalization> {
  constructor(
    valueFactory: DaffAppliedPersonalizationValueFactory,
  ) {
    super(MockAppliedPersonalization, valueFactory);
  }
}
