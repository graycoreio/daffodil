import { MagentoCart } from '@daffodil/cart/driver/magento/2.4.7';

import { MagentoCartItemWithCrossSell } from './cart-item-with-cross-sell.type';

export interface MagentoCartWithCrossSell extends MagentoCart {
  items: Array<MagentoCartItemWithCrossSell>;
}
