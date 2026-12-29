import { Injectable } from '@angular/core';

import { DaffCartFactory } from '@daffodil/cart/testing';
import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffCartWithCrossSellProducts } from '@daffodil/cross-sell-products';
import { DaffProductKindFactory } from '@daffodil/product/testing';

/**
 * Model factory for {@link DaffCartWithCrossSellProducts}.
 * Creates a cart with the cart factory and adds three cross-sell products from the product factory to it.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffCartWithCrossSellProductsFactory extends DaffModelFactory<DaffCartWithCrossSellProducts> {
  constructor(
    private cartFactory: DaffCartFactory,
    private productFactory: DaffProductKindFactory,
  ) {
    super();
  }

  override create(partial: Partial<DaffCartWithCrossSellProducts> = {}): DaffCartWithCrossSellProducts {
    return {
      ...this.cartFactory.create(),
      crossSells: this.productFactory.createMany(3),
      ...partial,
    };
  }
}
