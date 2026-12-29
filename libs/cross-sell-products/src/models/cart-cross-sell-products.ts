import { DaffCart } from '@daffodil/cart';
import { DaffProduct } from '@daffodil/product';

/**
 * The fields that a cross-sell products driver adds to a cart.
 * Import `@daffodil/cross-sell-products/driver/declare` to add them to the `DaffCart` type. Each driver does.
 */
export interface DaffCartCrossSellProducts {
  /**
   * The cross-sell products of the cart.
   */
  crossSells?: DaffProduct[];
}

/**
 * A cart that has the fields that a cross-sell products driver adds.
 * Use it where `DaffCart` does not have those fields, such as in code that does not import a driver.
 */
export type DaffCartWithCrossSellProducts = DaffCart & DaffCartCrossSellProducts;
