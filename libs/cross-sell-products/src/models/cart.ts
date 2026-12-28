// the compiler only finds the module that is extended below when the file imports it
// eslint-disable-next-line import/no-unassigned-import
import type {} from '@daffodil/cart';
import { DaffProduct } from '@daffodil/product';

declare module '@daffodil/cart' {
  interface DaffCart {
    /**
     * The cross-sell products of the cart.
     * A cart driver sets it when the cross-sell products driver of its platform is set up.
     */
    crossSells?: DaffProduct[];
  }
}
