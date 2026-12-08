import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  DaffProductImageFactory,
  MockProduct,
} from '@daffodil/product/testing';
import {
  DaffPersonalizableProduct,
  DaffPersonalizationOptionBase,
} from '@daffodil/product-personalization';

import { DaffPersonalizationOptionKindFactory } from './option-kind.factory';

export class MockPersonalizableProduct extends MockProduct implements DaffPersonalizableProduct<any> {
  personalization: Array<DaffPersonalizationOptionBase> = this.optionFactory.createMany(faker.number.int({ min: 1, max: 4 }))
    .map((option, i) => ({ ...option, sortOrder: i }));

  constructor(
    imageFactory: DaffProductImageFactory,
    private optionFactory: DaffPersonalizationOptionKindFactory,
  ) {
    super(imageFactory);
  }
}

/**
 * Creates products that always have personalization options.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffPersonalizableProductFactory extends DaffModelFactory<DaffPersonalizableProduct<any>, typeof MockPersonalizableProduct> {
  constructor(
    imageFactory: DaffProductImageFactory,
    optionFactory: DaffPersonalizationOptionKindFactory,
  ) {
    super(MockPersonalizableProduct, imageFactory, optionFactory);
  }
}

/**
 * Adds personalization to products made by `DaffProductExtensionFactory`.
 * Register it with `provideDaffProductExtraProductFactories`.
 * About a third of the products get personalization options. The rest get an empty list.
 * It only creates the `personalization` field so that it does not overwrite the other product fields.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffProductPersonalizationExtraFactory extends DaffModelFactory<DaffPersonalizableProduct<any>> {
  constructor(
    private optionFactory: DaffPersonalizationOptionKindFactory,
  ) {
    super(null);
  }

  create(partial: Partial<DaffPersonalizableProduct<any>> = {}): DaffPersonalizableProduct<any> {
    const personalization = partial.personalization ?? (
      faker.number.int({ min: 0, max: 2 }) === 0
        ? this.optionFactory.createMany(faker.number.int({ min: 1, max: 4 })).map((option, i) => ({ ...option, sortOrder: i }))
        : []
    );

    return <DaffPersonalizableProduct<any>>{ personalization };
  }
}
