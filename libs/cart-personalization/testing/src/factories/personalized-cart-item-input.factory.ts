import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffCartItemInputType } from '@daffodil/cart';
import { DaffPersonalizedCartItemInput } from '@daffodil/cart-personalization';
import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffTextPersonalizationInputFactory } from '@daffodil/product-personalization/testing';

export class MockPersonalizedCartItemInput implements DaffPersonalizedCartItemInput {
  type = DaffCartItemInputType.Simple;
  productId = faker.string.uuid();
  qty = faker.number.int({ min: 1, max: 5 });
  personalization = this.inputFactory.createMany(2);

  constructor(
    private inputFactory: DaffTextPersonalizationInputFactory,
  ) {}
}

@Injectable({
  providedIn: 'root',
})
export class DaffPersonalizedCartItemInputFactory extends DaffModelFactory<DaffPersonalizedCartItemInput, typeof MockPersonalizedCartItemInput> {
  constructor(
    inputFactory: DaffTextPersonalizationInputFactory,
  ) {
    super(MockPersonalizedCartItemInput, inputFactory);
  }
}
