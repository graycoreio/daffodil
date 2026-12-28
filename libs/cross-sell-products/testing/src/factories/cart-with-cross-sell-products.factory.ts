import { Injectable } from '@angular/core';

import {
  DaffCartShippingRateFactory,
  DaffCartTotalFactory,
  MockCart,
} from '@daffodil/cart/testing';
import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffCartWithCrossSellProducts } from '@daffodil/cross-sell-products';
import { DaffProduct } from '@daffodil/product';
import { DaffProductKindFactory } from '@daffodil/product/testing';

/**
 * Mock class for {@link DaffCartWithCrossSellProducts}.
 */
export class MockDaffCartWithCrossSellProducts extends MockCart implements DaffCartWithCrossSellProducts {
  crossSells: DaffProduct[];

  constructor(
    totalFactory: DaffCartTotalFactory,
    shippingInformationFactory: DaffCartShippingRateFactory,
    productFactory: DaffProductKindFactory,
  ) {
    super(totalFactory, shippingInformationFactory);

    this.crossSells = productFactory.createMany(3);
  }
}

/**
 * Model factory for {@link DaffCartWithCrossSellProducts}.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffCartWithCrossSellProductsFactory extends DaffModelFactory<DaffCartWithCrossSellProducts, typeof MockDaffCartWithCrossSellProducts>{
  constructor(
    totalFactory: DaffCartTotalFactory,
    shippingInformationFactory: DaffCartShippingRateFactory,
    productFactory: DaffProductKindFactory,
  ) {
    super(MockDaffCartWithCrossSellProducts, totalFactory, shippingInformationFactory, productFactory);
  }
}
