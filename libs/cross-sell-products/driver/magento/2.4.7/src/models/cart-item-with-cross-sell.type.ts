import { MagentoCartItem } from '@daffodil/cart/driver/magento/2.4.7';
import { MagentoProductPreview } from '@daffodil/product/driver/magento/2.4.7';

/**
 * A cart whose items include a list of cross-sell products.
 */
export interface MagentoCartItemWithCrossSell extends MagentoCartItem {
  product: MagentoCartItem['product'] & {
    crosssell_products: Array<MagentoProductPreview>;
  };
}
