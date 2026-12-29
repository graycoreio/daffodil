// the compiler only finds the module that is extended below when the file imports it
// eslint-disable-next-line import/no-unassigned-import
import type {} from '@daffodil/cart';
import { DaffCartCrossSellProducts } from '@daffodil/cross-sell-products';

declare module '@daffodil/cart' {

  interface DaffCart extends DaffCartCrossSellProducts {}
}
