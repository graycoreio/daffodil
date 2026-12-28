import { DaffProduct } from '@daffodil/product';

/**
 * The fields that a cross-sell products driver adds to a cart.
 * Import `@daffodil/cross-sell-products/declare` to add them to the `DaffCart` type. Each driver does.
 */
export interface DaffCartCrossSellProducts {
  /**
   * The cross-sell products of the cart.
   */
  crossSells?: DaffProduct[];
}
