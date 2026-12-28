import { Injectable } from '@angular/core';

import { DaffCart } from '@daffodil/cart';
import { DaffCartFactory } from '@daffodil/cart/testing';
import { DaffModelFactory } from '@daffodil/core/testing';
// loads the `crossSells` field that `@daffodil/cross-sell-products` adds to `DaffCart`
// eslint-disable-next-line import/no-unassigned-import
import '@daffodil/cross-sell-products';
import { DaffProductKindFactory } from '@daffodil/product/testing';

/**
 * Model factory for a {@link DaffCart} that has cross-sell products.
 * Creates a cart with the cart factory and adds three cross-sell products from the product factory to it.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffCartWithCrossSellProductsFactory extends DaffModelFactory<DaffCart> {
  constructor(
    private cartFactory: DaffCartFactory,
    private productFactory: DaffProductKindFactory,
  ) {
    super();
  }

  override create(partial: Partial<DaffCart> = {}): DaffCart {
    return {
      ...this.cartFactory.create(),
      crossSells: this.productFactory.createMany(3),
      ...partial,
    };
  }
}
