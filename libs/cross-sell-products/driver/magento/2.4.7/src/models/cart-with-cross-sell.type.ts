import type { MagentoCart } from '@daffodil/platform-types-magento/auto';

import { MagentoCartItemWithCrossSell } from './cart-item-with-cross-sell.type';

/**
 * A cart whose items include a list of cross-sell products.
 */
export interface MagentoCartWithCrossSell extends Omit<MagentoCart, 'items'> {
  items: Array<MagentoCartItemWithCrossSell>;
}
