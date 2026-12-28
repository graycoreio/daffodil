import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import {
  MockCart ,
  DaffCartFactory,
} from '@daffodil/cart/testing';
import { DaffCartWithStoreCredit } from '@daffodil/cart-store-credit';
import { DaffModelFactory } from '@daffodil/core/testing';

/**
 * Mock class for {@link DaffCartWithStoreCredit}.
 *
 * @deprecated in favor of {@link DaffCartWithStoreCreditFactory} Deprecated in version 0.96.0. Will be removed in version 0.99.0.
 */
export class MockDaffCartWithStoreCredit extends MockCart implements DaffCartWithStoreCredit {
  appliedStoreCredit = faker.number.int({ min: 0, max: 1000 });
};

/**
 * Model factory for {@link DaffCartWithStoreCredit}.
 * Creates a cart with the cart factory and adds an applied store credit to it.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffCartWithStoreCreditFactory extends DaffModelFactory<DaffCartWithStoreCredit> {
  constructor(
    private cartFactory: DaffCartFactory,
  ) {
    super();
  }

  override create(partial: Partial<DaffCartWithStoreCredit> = {}): DaffCartWithStoreCredit {
    return {
      ...this.cartFactory.create(),
      appliedStoreCredit: faker.number.int({ min: 0, max: 1000 }),
      ...partial,
    };
  }
}
